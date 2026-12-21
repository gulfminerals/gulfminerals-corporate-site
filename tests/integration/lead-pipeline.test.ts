import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createApp } from '../../apps/api/src/index'
import { dispatchSingleLeadCreatedEvent } from '../../apps/api/src/workers/dispatcher'
import {
  createReactEmailRenderer,
  processEmailJob,
} from '../../apps/api/src/workers/email.worker'
import { processCrmJob } from '../../apps/api/src/workers/crm.worker'
import { ResendAdapter } from '../../apps/api/src/adapters/email/resend.adapter'
import { RestCrmAdapter } from '../../apps/api/src/adapters/crm/crm.adapter'
import * as emailService from '../../apps/api/src/services/email.service'
import * as outboxService from '../../apps/api/src/services/outbox.service'
import { OUTBOX_EVENT_TYPES, OUTBOX_STATUSES } from '@gulf-minerals/shared'
import type { Database, OutboxRow } from '@gulf-minerals/database'
import type { Env } from '../../apps/api/src/env'

describe('Phase 9 Integration: Full lead -> outbox -> email + CRM pipeline', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('processes lead submission through outbox fan-out, React Email SSR, Resend, and CRM sync', async () => {
    const insertedOutbox: Array<Record<string, unknown>> = []
    const fakeTx = {
      insert: vi.fn(() => ({
        values: vi.fn((vals: unknown) => {
          if (Array.isArray(vals)) insertedOutbox.push(...(vals as Array<Record<string, unknown>>))
          else insertedOutbox.push(vals as Record<string, unknown>)
          return { onConflictDoNothing: vi.fn(async () => { }) }
        }),
      })),
      update: vi.fn(() => ({ set: vi.fn(() => ({ where: vi.fn(async () => { }) })) })),
    }
    const fakeDb = {
      transaction: vi.fn(async (fn: (tx: typeof fakeTx) => Promise<void>) => fn(fakeTx)),
      select: vi.fn(() => ({
        from: vi.fn(() => ({
          where: vi.fn(() => ({ limit: vi.fn(async () => []) })),
        })),
      })),
      insert: vi.fn(() => ({
        values: vi.fn(() => ({ onConflictDoUpdate: vi.fn(async () => { }) })),
      })),
      update: vi.fn(() => ({ set: vi.fn(() => ({ where: vi.fn(async () => { }) })) })),
    } as unknown as Database

    const app = createApp({
      leads: {
        createDb: () => ({ db: fakeDb, pool: { end: vi.fn(async () => { }) } }),
        verifyTurnstile: async () => ({ success: true }),
        checkRateLimit: async () => ({ allowed: true }),
      },
    })

    const env: Env = {
      DATABASE_URL: 'postgresql://user:pass@localhost:5432/test',
      ADMIN_EMAIL: 'admin@gulfmineral.com',
      FROM_EMAIL: 'enquiries@gulfminerals.net',
      COMPANY_NAME: 'Gulf Minerals',
      WEBSITE_URL: 'https://gulfminerals.net',
      CRM_PROVIDER: 'rest',
      CRM_API_URL: 'https://crm.example.com/leads',
    }

    const res = await app.request(
      '/api/leads',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: 'Khalid Al-Maktoum',
          businessEmail: 'khalid@example.com',
          phone: '+971509998888',
          company: 'Emirates Industrial',
          country: 'UAE',
          message: 'Urgent enquiry for 500MT silica sand shipment.',
          consentAccepted: true,
        }),
      },
      env
    )

    expect(res.status).toBe(202)
    const { correlationId, leadId } = (await res.json()) as {
      correlationId: string
      leadId: string
    }
    expect(correlationId).toBeTruthy()
    expect(leadId).toBeTruthy()

    const leadCreatedEvent = insertedOutbox.find(
      (e) => e.eventType === OUTBOX_EVENT_TYPES.LEAD_CREATED
    ) as unknown as OutboxRow
    expect(leadCreatedEvent).toBeDefined()

    await dispatchSingleLeadCreatedEvent(fakeDb, leadCreatedEvent, 'dispatcher-int')
    expect(insertedOutbox.some((e) => e.eventType === OUTBOX_EVENT_TYPES.EMAIL_ADMIN_NOTIFICATION)).toBe(true)
    expect(insertedOutbox.some((e) => e.eventType === OUTBOX_EVENT_TYPES.EMAIL_LEAD_THANK_YOU)).toBe(true)
    expect(insertedOutbox.some((e) => e.eventType === OUTBOX_EVENT_TYPES.CRM_UPSERT_LEAD)).toBe(true)

    vi.spyOn(emailService, 'findEmailLogByIdempotencyKey').mockResolvedValue(null)
    vi.spyOn(emailService, 'isEmailSuppressed').mockResolvedValue(false)
    vi.spyOn(outboxService, 'markOutboxCompleted').mockResolvedValue(undefined)

    const resendFetch = vi.fn(async () =>
      new Response(JSON.stringify({ id: 're_int_1' }), { status: 200 })
    ) as unknown as typeof fetch
    const resendAdapter = new ResendAdapter({ apiKey: 're_test', fetchFn: resendFetch })
    const renderer = createReactEmailRenderer({
      companyName: 'Gulf Minerals',
      websiteUrl: 'https://gulfminerals.net',
    })

    const adminJob = insertedOutbox.find(
      (e) => e.eventType === OUTBOX_EVENT_TYPES.EMAIL_ADMIN_NOTIFICATION
    ) as unknown as OutboxRow
    adminJob.id = 'job-admin'
    adminJob.status = OUTBOX_STATUSES.PROCESSING

    const thankYouJob = insertedOutbox.find(
      (e) => e.eventType === OUTBOX_EVENT_TYPES.EMAIL_LEAD_THANK_YOU
    ) as unknown as OutboxRow
    thankYouJob.id = 'job-lead'
    thankYouJob.status = OUTBOX_STATUSES.PROCESSING

    expect(
      await processEmailJob(
        fakeDb,
        adminJob,
        'email-worker-int',
        resendAdapter,
        { fromEmail: env.FROM_EMAIL, adminEmail: env.ADMIN_EMAIL, companyName: env.COMPANY_NAME },
        renderer
      )
    ).toBe('sent')

    expect(
      await processEmailJob(
        fakeDb,
        thankYouJob,
        'email-worker-int',
        resendAdapter,
        { fromEmail: env.FROM_EMAIL, adminEmail: env.ADMIN_EMAIL, companyName: env.COMPANY_NAME },
        renderer
      )
    ).toBe('sent')

    const crmFetch = vi.fn(async () =>
      new Response(JSON.stringify({ id: 'crm_int_1' }), { status: 201 })
    ) as unknown as typeof fetch
    const crmAdapter = new RestCrmAdapter({
      apiUrl: 'https://crm.example.com/leads',
      apiKey: 'crm_test',
      fetchFn: crmFetch,
    })

    const crmJob = insertedOutbox.find(
      (e) => e.eventType === OUTBOX_EVENT_TYPES.CRM_UPSERT_LEAD
    ) as unknown as OutboxRow
    crmJob.id = 'job-crm'
    crmJob.status = OUTBOX_STATUSES.PROCESSING

    expect(await processCrmJob(fakeDb, crmJob, 'crm-worker-int', crmAdapter)).toBe('synced')
  })
})
