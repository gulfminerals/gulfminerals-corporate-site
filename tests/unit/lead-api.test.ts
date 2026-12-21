import { describe, it, expect, vi } from 'vitest'
import { createApp } from '../../apps/api/src/index'
import { verifyTurnstileToken } from '../../apps/api/src/services/turnstile.service'
import type { Env } from '../../apps/api/src/env'
import type { Database } from '@gulf-minerals/database'

const baseEnv: Env = {
  DATABASE_URL: 'postgresql://user:pass@localhost:5432/test',
  ADMIN_EMAIL: 'admin@gulfmineral.com',
  FROM_EMAIL: 'enquiries@gulfminerals.net',
  COMPANY_NAME: 'Gulf Minerals',
  WEBSITE_URL: 'https://gulfminerals.net',
  CRM_PROVIDER: 'none',
  ENVIRONMENT: 'test',
}

const validBody = {
  fullName: 'Tariq Al-Mansoor',
  businessEmail: 'TARIQ@EXAMPLE.COM',
  phone: '+971501234567',
  company: 'Al-Mansoor Trading',
  country: 'UAE',
  message: 'We need an urgent quote for industrial silica sand supply.',
  consentAccepted: true,
}

describe('Phase 2: Lead submission API & Turnstile', () => {
  it('returns 202 Accepted with correlationId and hashes client IP', async () => {
    const createLeadMock = vi.fn(async (_db, params) => ({
      leadId: '11111111-1111-4111-8111-111111111111',
      correlationId: params.correlationId,
      createdAt: new Date(),
    }))

    const app = createApp({
      leads: {
        createDb: () => ({ db: {} as Database, pool: { end: vi.fn(async () => { }) } }),
        verifyTurnstile: async () => ({ success: true, skipped: true }),
        checkRateLimit: async () => ({ allowed: true }),
        createLead: createLeadMock,
      },
    })

    const res = await app.request(
      '/api/leads',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'cf-connecting-ip': '203.0.113.42',
        },
        body: JSON.stringify(validBody),
      },
      baseEnv
    )

    expect(res.status).toBe(202)
    const json = (await res.json()) as Record<string, unknown>
    expect(json.success).toBe(true)
    expect(json.leadId).toBe('11111111-1111-4111-8111-111111111111')
    expect(typeof json.correlationId).toBe('string')
    expect(res.headers.get('X-Correlation-Id')).toBe(json.correlationId)

    expect(createLeadMock).toHaveBeenCalledTimes(1)
    const callArgs = createLeadMock.mock.calls[0]?.[1]
    expect(callArgs?.input.businessEmail).toBe('tariq@example.com')
    expect(callArgs?.ipHash).not.toBe('203.0.113.42')
    expect(callArgs?.ipHash).toHaveLength(64)
  })

  it('silently accepts honeypot submissions with 202 without persisting', async () => {
    const createLeadMock = vi.fn()
    const app = createApp({
      leads: {
        createLead: createLeadMock,
      },
    })

    const res = await app.request(
      '/api/leads',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...validBody, website: 'https://spam.example' }),
      },
      baseEnv
    )

    expect(res.status).toBe(202)
    expect(createLeadMock).not.toHaveBeenCalled()
  })

  it('returns 400 with field errors when consent is missing or payload is invalid', async () => {
    const app = createApp()
    const res = await app.request(
      '/api/leads',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'A',
          businessEmail: 'not-an-email',
          country: '',
          message: 'short',
          consentAccepted: false,
        }),
      },
      baseEnv
    )

    expect(res.status).toBe(400)
    const json = (await res.json()) as { fields: Record<string, string> }
    expect(json.fields.fullName).toBeDefined()
    expect(json.fields.businessEmail).toBeDefined()
    expect(json.fields.consentAccepted).toBeDefined()
  })

  it('returns 403 when Turnstile verification fails', async () => {
    const app = createApp({
      leads: {
        verifyTurnstile: async () => ({ success: false, errorCodes: ['invalid-input-response'] }),
      },
    })

    const res = await app.request(
      '/api/leads',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validBody),
      },
      baseEnv
    )

    expect(res.status).toBe(403)
  })

  it('returns 429 with Retry-After when rate limit is exceeded', async () => {
    const app = createApp({
      leads: {
        createDb: () => ({ db: {} as Database, pool: { end: vi.fn(async () => { }) } }),
        verifyTurnstile: async () => ({ success: true }),
        checkRateLimit: async () => ({
          allowed: false,
          reason: 'ip_limit_exceeded',
          retryAfterSeconds: 900,
        }),
      },
    })

    const res = await app.request(
      '/api/leads',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validBody),
      },
      baseEnv
    )

    expect(res.status).toBe(429)
    expect(res.headers.get('Retry-After')).toBe('900')
  })

  it('verifies Turnstile tokens against Cloudflare siteverify', async () => {
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ success: true }), { status: 200 })
    ) as unknown as typeof fetch

    const ok = await verifyTurnstileToken({
      token: 'valid-token',
      secretKey: 'secret',
      remoteIp: '1.2.3.4',
      fetchFn: fetchMock,
    })
    expect(ok.success).toBe(true)

    const missing = await verifyTurnstileToken({
      token: undefined,
      secretKey: 'secret',
      fetchFn: fetchMock,
    })
    expect(missing.success).toBe(false)
    expect(missing.errorCodes).toContain('missing-input-response')
  })
})
