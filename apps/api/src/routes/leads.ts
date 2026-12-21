import { Hono } from 'hono'
import { createPoolDb, type Database } from '@gulf-minerals/database'
import { leadSubmissionSchema } from '@gulf-minerals/shared'
import type { Env } from '../env'
import { extractClientIp, hashIdentifier } from '../middleware/security'
import { checkLeadRateLimit, type RateLimitResult } from '../middleware/rate-limit'
import { verifyTurnstileToken, type TurnstileVerificationResult } from '../services/turnstile.service'
import { createLeadWithOutbox, type CreateLeadResult } from '../services/lead.service'

export interface LeadsRouteDeps {
  createDb?: (databaseUrl: string) => { db: Database; pool: { end: () => Promise<void> } }
  verifyTurnstile?: (params: {
    token?: string
    secretKey?: string
    remoteIp?: string
  }) => Promise<TurnstileVerificationResult>
  checkRateLimit?: (
    db: Database,
    params: { ipHash: string; businessEmail: string }
  ) => Promise<RateLimitResult>
  createLead?: (
    db: Database,
    params: {
      input: ReturnType<typeof leadSubmissionSchema.parse>
      ipHash: string
      userAgent: string | null
      correlationId: string
    }
  ) => Promise<CreateLeadResult>
}

export function createLeadsRouter(deps: LeadsRouteDeps = {}): Hono<{ Bindings: Env }> {
  const router = new Hono<{ Bindings: Env }>()

  const getDb = deps.createDb ?? createPoolDb
  const verifyTurnstile = deps.verifyTurnstile ?? verifyTurnstileToken
  const rateLimit = deps.checkRateLimit ?? checkLeadRateLimit
  const insertLead = deps.createLead ?? createLeadWithOutbox

  router.post('/', async (c) => {
    const correlationId = c.req.header('x-correlation-id') || crypto.randomUUID()
    c.header('X-Correlation-Id', correlationId)

    let rawBody: unknown
    try {
      rawBody = await c.req.json()
    } catch {
      return c.json({ error: 'Invalid JSON body', correlationId }, 400)
    }

    if (typeof rawBody !== 'object' || rawBody === null) {
      return c.json({ error: 'Request body must be a JSON object', correlationId }, 400)
    }

    const bodyRecord = rawBody as Record<string, unknown>

    // Honeypot check: silently accept to avoid tipping off bots
    if (typeof bodyRecord.website === 'string' && bodyRecord.website.trim().length > 0) {
      return c.json(
        {
          success: true,
          correlationId,
          message: 'Thank you. Your enquiry has been received. Our team will get back to you shortly.',
        },
        202
      )
    }

    const parsed = leadSubmissionSchema.safeParse(rawBody)
    if (!parsed.success) {
      const fields: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        const key = issue.path[0]
        if (key !== undefined && !(String(key) in fields)) {
          fields[String(key)] = issue.message
        }
      }
      return c.json({ error: 'Validation failed', fields, correlationId }, 400)
    }

    const clientIp = extractClientIp(c.req.raw.headers)
    const turnstileResult = await verifyTurnstile({
      token: parsed.data.turnstileToken,
      secretKey: c.env.TURNSTILE_SECRET_KEY,
      remoteIp: clientIp,
    })

    if (!turnstileResult.success) {
      return c.json(
        {
          error: 'Security verification failed. Please refresh and try again.',
          correlationId,
        },
        403
      )
    }

    if (!c.env.DATABASE_URL) {
      console.error(JSON.stringify({ level: 'error', event: 'missing_database_url', correlationId }))
      return c.json({ error: 'Server configuration error', correlationId }, 500)
    }

    const ipHash = await hashIdentifier(clientIp, c.env.IP_HASH_SALT ?? 'gulf-minerals')
    const userAgent = c.req.header('user-agent')?.slice(0, 256) ?? null

    const { db, pool } = getDb(c.env.DATABASE_URL)
    try {
      const limitCheck = await rateLimit(db, {
        ipHash,
        businessEmail: parsed.data.businessEmail,
      })

      if (!limitCheck.allowed) {
        if (limitCheck.retryAfterSeconds) {
          c.header('Retry-After', String(limitCheck.retryAfterSeconds))
        }
        return c.json(
          {
            error: 'Too many requests. Please try again later.',
            correlationId,
          },
          429
        )
      }

      const result = await insertLead(db, {
        input: parsed.data,
        ipHash,
        userAgent,
        correlationId,
      })

      console.info(
        JSON.stringify({
          level: 'info',
          event: 'lead_accepted',
          correlationId: result.correlationId,
          leadId: result.leadId,
        })
      )

      return c.json(
        {
          success: true,
          correlationId: result.correlationId,
          leadId: result.leadId,
          message:
            'Thank you. Your enquiry has been received. Our team will get back to you shortly.',
        },
        202
      )
    } catch (err) {
      console.error(
        JSON.stringify({
          level: 'error',
          event: 'lead_persist_failed',
          correlationId,
          error: err instanceof Error ? err.message : 'Unknown error',
        })
      )
      return c.json(
        {
          error: 'Failed to store enquiry. Please try again.',
          correlationId,
        },
        500
      )
    } finally {
      await pool.end()
    }
  })

  return router
}
