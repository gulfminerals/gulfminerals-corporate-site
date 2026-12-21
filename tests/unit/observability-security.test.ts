import { describe, it, expect, vi } from 'vitest'
import {
  maskEmail,
  sanitizeLogMeta,
  reportErrorToSentry,
} from '../../apps/api/src/services/logger.service'
import { createApp } from '../../apps/api/src/index'
import type { Env } from '../../apps/api/src/env'
import type { Database } from '@gulf-minerals/database'

describe('Phase 8: Observability, PII redaction, and security', () => {
  it('redacts secrets and PII while masking email addresses in logs', () => {
    const sanitized = sanitizeLogMeta({
      correlationId: 'corr-123',
      apiKey: 're_secret_123',
      password: 'hunter2',
      message: 'Confidential body',
      businessEmail: 'tariq@gulfminerals.net',
      nested: {
        authorization: 'Bearer xyz',
        recipientEmail: 'admin@gulfmineral.com',
      },
    })

    expect(sanitized.correlationId).toBe('corr-123')
    expect(sanitized.apiKey).toBe('[REDACTED]')
    expect(sanitized.password).toBe('[REDACTED]')
    expect(sanitized.message).toBe('[REDACTED]')
    expect(sanitized.businessEmail).toBe('t***@gulfminerals.net')
    expect((sanitized.nested as Record<string, unknown>).authorization).toBe('[REDACTED]')
    expect((sanitized.nested as Record<string, unknown>).recipientEmail).toBe('a***@gulfmineral.com')
    expect(maskEmail('x@y.com')).toBe('x***@y.com')
  })

  it('sends lightweight Sentry store payload when SENTRY_DSN is configured', async () => {
    const fetchMock = vi.fn(async () => new Response('{"id":"evt1"}', { status: 200 })) as unknown as typeof fetch

    const ok = await reportErrorToSentry({
      dsn: 'https://public123@o123.ingest.sentry.io/456',
      error: new Error('Worker failure'),
      correlationId: 'corr-sentry-1',
      environment: 'production',
      fetchFn: fetchMock,
    })

    expect(ok).toBe(true)
    expect(fetchMock).toHaveBeenCalledWith(
      'https://o123.ingest.sentry.io/api/456/store/',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'X-Sentry-Auth': expect.stringContaining('sentry_key=public123'),
        }),
      })
    )
  })

  it('protects /api/metrics with Bearer token authentication', async () => {
    const app = createApp({
      metrics: {
        createDb: () => ({ db: {} as Database, pool: { end: vi.fn(async () => { }) } }),
        collectMetrics: async () => ({
          leadsReceived: 12,
          outbox: { completed: 36, dead_letter: 0 },
          emails: { delivered: 24 },
          crm: { synced: 12 },
          avgProcessingLatencyMs: 420,
        }),
      },
    })

    const env: Env = {
      DATABASE_URL: 'postgresql://user:pass@localhost:5432/test',
      ADMIN_EMAIL: 'admin@gulfmineral.com',
      FROM_EMAIL: 'enquiries@gulfminerals.net',
      COMPANY_NAME: 'Gulf Minerals',
      WEBSITE_URL: 'https://gulfminerals.net',
      CRM_PROVIDER: 'none',
      METRICS_API_TOKEN: 'metrics-secret-token',
    }

    const unauth = await app.request('/api/metrics', { method: 'GET' }, env)
    expect(unauth.status).toBe(401)

    const auth = await app.request(
      '/api/metrics',
      {
        method: 'GET',
        headers: { Authorization: 'Bearer metrics-secret-token' },
      },
      env
    )
    expect(auth.status).toBe(200)
    const body = (await auth.json()) as { metrics: { leadsReceived: number } }
    expect(body.metrics.leadsReceived).toBe(12)
  })
})
