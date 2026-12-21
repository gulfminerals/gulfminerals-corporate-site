import { Hono } from 'hono'
import {
  createPoolDb,
  eq,
  emailLog,
  emailSuppressions,
  type Database,
} from '@gulf-minerals/database'
import { EMAIL_LOG_STATUSES, SUPPRESSION_REASONS } from '@gulf-minerals/shared'
import type { Env } from '../env'

const SVIX_TOLERANCE_SECONDS = 300

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

function bytesToBase64(bytes: ArrayBuffer): string {
  const arr = new Uint8Array(bytes)
  let binary = ''
  for (let i = 0; i < arr.length; i++) {
    binary += String.fromCharCode(arr[i]!)
  }
  return btoa(binary)
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return diff === 0
}

/**
 * Verifies Resend (Svix) webhook HMAC-SHA256 signatures using Web Crypto.
 */
export async function verifySvixSignature(params: {
  payload: string
  svixId: string | undefined
  svixTimestamp: string | undefined
  svixSignature: string | undefined
  secret: string
  nowSeconds?: number
}): Promise<boolean> {
  const { payload, svixId, svixTimestamp, svixSignature, secret } = params
  if (!svixId || !svixTimestamp || !svixSignature || !secret) {
    return false
  }

  const ts = Number(svixTimestamp)
  if (!Number.isFinite(ts)) return false

  const now = params.nowSeconds ?? Math.floor(Date.now() / 1000)
  if (Math.abs(now - ts) > SVIX_TOLERANCE_SECONDS) {
    return false
  }

  const rawSecret = secret.startsWith('whsec_') ? secret.slice(6) : secret
  let keyBytes: Uint8Array
  try {
    keyBytes = base64ToBytes(rawSecret)
  } catch {
    return false
  }

  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )

  const signedContent = new TextEncoder().encode(`${svixId}.${svixTimestamp}.${payload}`)
  const signatureBuffer = await crypto.subtle.sign('HMAC', cryptoKey, signedContent)
  const expectedBase64 = bytesToBase64(signatureBuffer)

  const candidates = svixSignature.split(' ')
  for (const candidate of candidates) {
    const [version, sig] = candidate.split(',')
    if (version === 'v1' && sig && timingSafeEqual(sig, expectedBase64)) {
      return true
    }
  }

  return false
}

export interface ResendWebhookEvent {
  type: string
  created_at?: string
  data?: {
    email_id?: string
    to?: string[]
    bounce?: {
      type?: string
      message?: string
    }
  }
}

export async function processResendWebhookEvent(
  db: Database,
  event: ResendWebhookEvent,
  svixId?: string
): Promise<{ handled: boolean; action: string }> {
  const now = new Date()
  const messageId = event.data?.email_id
  const recipients = (event.data?.to ?? []).map((e) => e.trim().toLowerCase())

  if (event.type === 'email.delivered') {
    if (messageId) {
      await db
        .update(emailLog)
        .set({
          status: EMAIL_LOG_STATUSES.DELIVERED,
          deliveredAt: now,
          updatedAt: now,
        })
        .where(eq(emailLog.providerMessageId, messageId))
    }
    return { handled: true, action: 'marked_delivered' }
  }

  if (event.type === 'email.bounced') {
    if (messageId) {
      await db
        .update(emailLog)
        .set({
          status: EMAIL_LOG_STATUSES.BOUNCED,
          errorCode: event.data?.bounce?.type ?? 'bounced',
          errorMessage: event.data?.bounce?.message ?? 'Email bounced',
          updatedAt: now,
        })
        .where(eq(emailLog.providerMessageId, messageId))
    }

    for (const email of recipients) {
      await db
        .insert(emailSuppressions)
        .values({
          email,
          reason: SUPPRESSION_REASONS.HARD_BOUNCE,
          sourceProvider: 'resend',
          providerEventId: svixId ?? messageId ?? null,
          details: event.data ?? null,
          suppressedAt: now,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: emailSuppressions.email,
          set: {
            reason: SUPPRESSION_REASONS.HARD_BOUNCE,
            providerEventId: svixId ?? messageId ?? null,
            details: event.data ?? null,
            updatedAt: now,
          },
        })
    }
    return { handled: true, action: 'bounced_and_suppressed' }
  }

  if (event.type === 'email.complained') {
    if (messageId) {
      await db
        .update(emailLog)
        .set({
          status: EMAIL_LOG_STATUSES.COMPLAINED,
          errorCode: 'complaint',
          errorMessage: 'Recipient marked email as spam',
          updatedAt: now,
        })
        .where(eq(emailLog.providerMessageId, messageId))
    }

    for (const email of recipients) {
      await db
        .insert(emailSuppressions)
        .values({
          email,
          reason: SUPPRESSION_REASONS.COMPLAINT,
          sourceProvider: 'resend',
          providerEventId: svixId ?? messageId ?? null,
          details: event.data ?? null,
          suppressedAt: now,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: emailSuppressions.email,
          set: {
            reason: SUPPRESSION_REASONS.COMPLAINT,
            providerEventId: svixId ?? messageId ?? null,
            details: event.data ?? null,
            updatedAt: now,
          },
        })
    }
    return { handled: true, action: 'complained_and_suppressed' }
  }

  return { handled: false, action: 'ignored_event_type' }
}

export interface WebhookRouteDeps {
  createDb?: (databaseUrl: string) => { db: Database; pool: { end: () => Promise<void> } }
  processEvent?: (
    db: Database,
    event: ResendWebhookEvent,
    svixId?: string
  ) => Promise<{ handled: boolean; action: string }>
}

export function createWebhookRouter(deps: WebhookRouteDeps = {}): Hono<{ Bindings: Env }> {
  const router = new Hono<{ Bindings: Env }>()
  const getDb = deps.createDb ?? createPoolDb
  const handleEvent = deps.processEvent ?? processResendWebhookEvent

  router.post('/resend', async (c) => {
    const rawBody = await c.req.text()
    const svixId = c.req.header('svix-id')
    const svixTimestamp = c.req.header('svix-timestamp')
    const svixSignature = c.req.header('svix-signature')

    if (!c.env.RESEND_WEBHOOK_SECRET) {
      return c.json({ error: 'Webhook secret not configured' }, 500)
    }

    const isValid = await verifySvixSignature({
      payload: rawBody,
      svixId,
      svixTimestamp,
      svixSignature,
      secret: c.env.RESEND_WEBHOOK_SECRET,
    })

    if (!isValid) {
      return c.json({ error: 'Invalid webhook signature' }, 401)
    }

    let event: ResendWebhookEvent
    try {
      event = JSON.parse(rawBody) as ResendWebhookEvent
    } catch {
      return c.json({ error: 'Invalid JSON payload' }, 400)
    }

    if (!c.env.DATABASE_URL) {
      return c.json({ error: 'Database not configured' }, 500)
    }

    const { db, pool } = getDb(c.env.DATABASE_URL)
    try {
      const result = await handleEvent(db, event, svixId)
      return c.json({ received: true, ...result }, 200)
    } finally {
      await pool.end()
    }
  })

  return router
}
