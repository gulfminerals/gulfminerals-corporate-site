import { describe, it, expect, vi, beforeEach } from 'vitest'
import { processEmailJob } from '../../apps/api/src/workers/email.worker'
import { processCrmJob } from '../../apps/api/src/workers/crm.worker'
import { reconcileStaleOutboxJobs } from '../../apps/api/src/services/outbox.service'
import * as emailService from '../../apps/api/src/services/email.service'
import * as outboxService from '../../apps/api/src/services/outbox.service'
import { OUTBOX_EVENT_TYPES, OUTBOX_STATUSES } from '@gulf-minerals/shared'
import type { Database, OutboxRow } from '@gulf-minerals/database'
import type { EmailAdapter } from '../../apps/api/src/adapters/email/email.interface'
import type { CrmAdapter } from '../../apps/api/src/adapters/crm/crm.interface'

const basePayload = {
  leadId: '66666666-6666-4666-8666-666666666666',
  correlationId: '77777777-7777-4777-8777-777777777777',
  fullName: 'Salma Al-Harthi',
  businessEmail: 'salma@example.com',
  phone: null,
  company: 'Oman Mining',
  country: 'Oman',
  message: 'Requesting mineral grade specification sheet.',
  consentVersion: '2026-01-v1',
  consentGivenAt: '2026-12-18T12:00:00.000Z',
  submittedAt: '2026-12-18T12:00:00.000Z',
}

function makeOutboxJob(eventType: string, id: string): OutboxRow {
  return {
    id,
    correlationId: basePayload.correlationId,
    leadId: basePayload.leadId,
    eventType,
    idempotencyKey: `${eventType}:${basePayload.leadId}`,
    payload: basePayload,
    status: OUTBOX_STATUSES.PROCESSING,
    attempts: 1,
    maxAttempts: 5,
    nextRunAt: new Date(),
    leaseOwner: 'worker-fi',
    leaseExpiresAt: new Date(Date.now() + 60_000),
    lockedAt: new Date(),
    completedAt: null,
    lastError: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
}

describe('Phase 9 Failure Injection: Resilience and isolation', () => {
  const fakeDb = {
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

  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(emailService, 'findEmailLogByIdempotencyKey').mockResolvedValue(null)
    vi.spyOn(emailService, 'isEmailSuppressed').mockResolvedValue(false)
    vi.spyOn(emailService, 'upsertEmailLogPending').mockResolvedValue(undefined)
    vi.spyOn(emailService, 'recordEmailSendOutcome').mockResolvedValue(undefined)
    vi.spyOn(outboxService, 'markOutboxCompleted').mockResolvedValue(undefined)
  })

  it('CRM outage does not block admin or lead email delivery', async () => {
    const emailAdapter: EmailAdapter = {
      providerName: 'resend',
      send: vi.fn(async () => ({ outcome: 'accepted', providerMessageId: 're_ok' })),
    }
    const crmAdapter: CrmAdapter = {
      providerName: 'rest',
      upsertLead: vi.fn(async () => ({
        outcome: 'retryable_error',
        httpStatus: 503,
        errorMessage: 'CRM down',
      })),
    }

    const crmRes = await processCrmJob(
      fakeDb,
      makeOutboxJob(OUTBOX_EVENT_TYPES.CRM_UPSERT_LEAD, 'crm-1'),
      'worker-fi',
      crmAdapter
    )
    const adminRes = await processEmailJob(
      fakeDb,
      makeOutboxJob(OUTBOX_EVENT_TYPES.EMAIL_ADMIN_NOTIFICATION, 'email-1'),
      'worker-fi',
      emailAdapter,
      { fromEmail: 'enquiries@gulfminerals.net', adminEmail: 'admin@gulfmineral.com' }
    )
    const leadRes = await processEmailJob(
      fakeDb,
      makeOutboxJob(OUTBOX_EVENT_TYPES.EMAIL_LEAD_THANK_YOU, 'email-2'),
      'worker-fi',
      emailAdapter,
      { fromEmail: 'enquiries@gulfminerals.net', adminEmail: 'admin@gulfmineral.com' }
    )

    expect(crmRes).toBe('retried')
    expect(adminRes).toBe('sent')
    expect(leadRes).toBe('sent')
  })

  it('admin email failure does not block lead thank-you email', async () => {
    let callCount = 0
    const emailAdapter: EmailAdapter = {
      providerName: 'resend',
      send: vi.fn(async () => {
        callCount += 1
        if (callCount === 1) {
          return { outcome: 'retryable_error', httpStatus: 500, errorMessage: 'Admin send 500' }
        }
        return { outcome: 'accepted', providerMessageId: 're_lead_ok' }
      }),
    }

    const adminRes = await processEmailJob(
      fakeDb,
      makeOutboxJob(OUTBOX_EVENT_TYPES.EMAIL_ADMIN_NOTIFICATION, 'email-1'),
      'worker-fi',
      emailAdapter,
      { fromEmail: 'enquiries@gulfminerals.net', adminEmail: 'admin@gulfmineral.com' }
    )
    const leadRes = await processEmailJob(
      fakeDb,
      makeOutboxJob(OUTBOX_EVENT_TYPES.EMAIL_LEAD_THANK_YOU, 'email-2'),
      'worker-fi',
      emailAdapter,
      { fromEmail: 'enquiries@gulfminerals.net', adminEmail: 'admin@gulfmineral.com' }
    )

    expect(adminRes).toBe('retried')
    expect(leadRes).toBe('sent')
  })

  it('reconciles expired leases from crashed workers into failed or dead_letter', async () => {
    const updateSetMock = vi.fn(() => ({ where: vi.fn(async () => { }) }))
    const staleDb = {
      select: vi.fn(() => ({
        from: vi.fn(() => ({
          where: vi.fn(async () => [
            { id: 'stale-retry', attempts: 2, maxAttempts: 5 },
            { id: 'stale-dlq', attempts: 5, maxAttempts: 5 },
          ]),
        })),
      })),
      update: vi.fn(() => ({ set: updateSetMock })),
    } as unknown as Database

    const res = await reconcileStaleOutboxJobs(staleDb)
    expect(res).toEqual({ requeued: 1, deadLettered: 1 })
    expect(updateSetMock).toHaveBeenCalledWith(
      expect.objectContaining({ status: OUTBOX_STATUSES.FAILED })
    )
    expect(updateSetMock).toHaveBeenCalledWith(
      expect.objectContaining({ status: OUTBOX_STATUSES.DEAD_LETTER })
    )
  })
})
