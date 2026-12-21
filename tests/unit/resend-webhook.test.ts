import { describe, it, expect, vi } from 'vitest'
import { ResendAdapter } from '../../apps/api/src/adapters/email/resend.adapter'
import {
  verifySvixSignature,
  processResendWebhookEvent,
} from '../../apps/api/src/webhooks/email.webhook'
import { createApp } from '../../apps/api/src/index'
import type { Env } from '../../apps/api/src/env'
import type { Database } from '@gulf-minerals/database'
import { EMAIL_LOG_STATUSES, SUPPRESSION_REASONS } from '@gulf-minerals/shared'

async function signSvixTestPayload(params: {
  svixId: string
  svixTimestamp: string
  payload: string
  secretBase64: string
}): Promise<string> {
  const raw = Uint8Array.from(atob(params.secretBase64), (c) => c.charCodeAt(0))
  const key = await crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
  ])
  const msg = new TextEncoder().encode(`${params.svixId}.${params.svixTimestamp}.${params.payload}`)
  const sig = await crypto.subtle.sign('HMAC', key, msg)
  const b64 = btoa(String.fromCharCode(...new Uint8Array(sig)))
  return `v1,${b64}`
}

describe('Phase 6: ResendAdapter and signed webhook handling', () => {
  it('ResendAdapter sends Idempotency-Key and classifies 200, 422, 429, and AbortError', async () => {
    const fetchOk = vi.fn(async () =>
      new Response(JSON.stringify({ id: 're_msg_1' }), { status: 200 })
    ) as unknown as typeof fetch
    const adapterOk = new ResendAdapter({ apiKey: 're_test', fetchFn: fetchOk })

    const okRes = await adapterOk.send({
      from: 'Gulf Minerals <enquiries@gulfminerals.net>',
      to: 'lead@example.com',
      subject: 'Test',
      html: '<p>Hi</p>',
      text: 'Hi',
      idempotencyKey: 'idem-1',
    })
    expect(okRes.outcome).toBe('accepted')
    expect(okRes.providerMessageId).toBe('re_msg_1')
    expect(fetchOk).toHaveBeenCalledWith(
      'https://api.resend.com/emails',
      expect.objectContaining({
        headers: expect.objectContaining({ 'Idempotency-Key': 'idem-1' }),
      })
    )

    const adapter422 = new ResendAdapter({
      apiKey: 're_test',
      fetchFn: vi.fn(async () =>
        new Response(JSON.stringify({ message: 'Invalid field' }), { status: 422 })
      ) as unknown as typeof fetch,
    })
    const permRes = await adapter422.send({
      from: 'a@b.com',
      to: 'c@d.com',
      subject: 'S',
      html: '<p>x</p>',
      text: 'x',
      idempotencyKey: 'idem-2',
    })
    expect(permRes.outcome).toBe('permanent_error')

    const adapter429 = new ResendAdapter({
      apiKey: 're_test',
      fetchFn: vi.fn(async () =>
        new Response(JSON.stringify({ message: 'Rate limited' }), { status: 429 })
      ) as unknown as typeof fetch,
    })
    const retryRes = await adapter429.send({
      from: 'a@b.com',
      to: 'c@d.com',
      subject: 'S',
      html: '<p>x</p>',
      text: 'x',
      idempotencyKey: 'idem-3',
    })
    expect(retryRes.outcome).toBe('retryable_error')

    const adapterTimeout = new ResendAdapter({
      apiKey: 're_test',
      fetchFn: vi.fn(async () => {
        const err = new Error('The operation was aborted')
        err.name = 'AbortError'
        throw err
      }) as unknown as typeof fetch,
    })
    const timeoutRes = await adapterTimeout.send({
      from: 'a@b.com',
      to: 'c@d.com',
      subject: 'S',
      html: '<p>x</p>',
      text: 'x',
      idempotencyKey: 'idem-4',
    })
    expect(timeoutRes.outcome).toBe('ambiguous_timeout')
  })

  it('verifies Svix webhook signatures and rejects tampered or expired requests', async () => {
    const secretBase64 = btoa('super-secret-webhook-key-123')
    const secret = `whsec_${secretBase64}`
    const svixId = 'msg_123'
    const now = 1_700_000_000
    const payload = JSON.stringify({ type: 'email.delivered', data: { email_id: 're_1' } })

    const sig = await signSvixTestPayload({
      svixId,
      svixTimestamp: String(now),
      payload,
      secretBase64,
    })

    expect(
      await verifySvixSignature({
        payload,
        svixId,
        svixTimestamp: String(now),
        svixSignature: sig,
        secret,
        nowSeconds: now + 10,
      })
    ).toBe(true)

    expect(
      await verifySvixSignature({
        payload: '{"type":"tampered"}',
        svixId,
        svixTimestamp: String(now),
        svixSignature: sig,
        secret,
        nowSeconds: now + 10,
      })
    ).toBe(false)

    expect(
      await verifySvixSignature({
        payload,
        svixId,
        svixTimestamp: String(now - 600),
        svixSignature: sig,
        secret,
        nowSeconds: now,
      })
    ).toBe(false)
  })

  it('updates email_log and adds bounced/complained recipients to email_suppressions', async () => {
    const updateSetMock = vi.fn(() => ({ where: vi.fn(async () => { }) }))
    const insertValuesMock = vi.fn(() => ({ onConflictDoUpdate: vi.fn(async () => { }) }))
    const fakeDb = {
      update: vi.fn(() => ({ set: updateSetMock })),
      insert: vi.fn(() => ({ values: insertValuesMock })),
    } as unknown as Database

    const bounceRes = await processResendWebhookEvent(
      fakeDb,
      {
        type: 'email.bounced',
        data: { email_id: 're_1', to: ['BAD@EXAMPLE.COM'], bounce: { type: 'hard' } },
      },
      'svix_1'
    )
    expect(bounceRes.action).toBe('bounced_and_suppressed')
    expect(updateSetMock).toHaveBeenCalledWith(
      expect.objectContaining({ status: EMAIL_LOG_STATUSES.BOUNCED })
    )
    expect(insertValuesMock).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'bad@example.com',
        reason: SUPPRESSION_REASONS.HARD_BOUNCE,
      })
    )

    const complaintRes = await processResendWebhookEvent(
      fakeDb,
      {
        type: 'email.complained',
        data: { email_id: 're_2', to: ['spam@example.com'] },
      },
      'svix_2'
    )
    expect(complaintRes.action).toBe('complained_and_suppressed')
    expect(insertValuesMock).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'spam@example.com',
        reason: SUPPRESSION_REASONS.COMPLAINT,
      })
    )
  })

  it('rejects unsigned webhook POST /api/webhooks/resend with 401', async () => {
    const app = createApp({
      webhooks: {
        createDb: () => ({ db: {} as Database, pool: { end: vi.fn(async () => { }) } }),
      },
    })

    const env: Env = {
      DATABASE_URL: 'postgresql://user:pass@localhost:5432/test',
      RESEND_WEBHOOK_SECRET: `whsec_${btoa('secret-key')}`,
      ADMIN_EMAIL: 'admin@gulfmineral.com',
      FROM_EMAIL: 'enquiries@gulfminerals.net',
      COMPANY_NAME: 'Gulf Minerals',
      WEBSITE_URL: 'https://gulfminerals.net',
      CRM_PROVIDER: 'none',
    }

    const res = await app.request(
      '/api/webhooks/resend',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'email.delivered' }),
      },
      env
    )
    expect(res.status).toBe(401)
  })
})
