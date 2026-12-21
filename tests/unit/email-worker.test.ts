import { describe, it, expect, vi, beforeEach } from 'vitest'
import { processEmailJob } from '../../apps/api/src/workers/email.worker'
import * as emailService from '../../apps/api/src/services/email.service'
import * as outboxService from '../../apps/api/src/services/outbox.service'
import {
  EMAIL_LOG_STATUSES,
  OUTBOX_EVENT_TYPES,
  OUTBOX_STATUSES,
} from '@gulf-minerals/shared'
import type { Database, OutboxRow } from '@gulf-minerals/database'
import type { EmailAdapter } from '../../apps/api/src/adapters/email/email.interface'

function makeJob(overrides: Partial<OutboxRow> = {}): OutboxRow {
  return {
    id: 'outbox-100',
    correlationId: 'corr-100',
    leadId: '22222222-2222-4222-8222-222222222222',
    eventType: OUTBOX_EVENT_TYPES.EMAIL_LEAD_THANK_YOU,
    idempotencyKey: 'email.lead_thank_you:22222222-2222-4222-8222-222222222222',
    payload: {
      leadId: '22222222-2222-4222-8222-222222222222',
      correlationId: '33333333-3333-4333-8333-333333333333',
      fullName: 'Layla Hassan',
      businessEmail: 'layla@example.com',
      phone: null,
      company: 'Gulf Corp',
      country: 'Oman',
      message: 'Requesting bulk industrial mineral quotation.',
      consentVersion: '2026-01-v1',
      consentGivenAt: new Date().toISOString(),
      submittedAt: new Date().toISOString(),
    },
    status: OUTBOX_STATUSES.PROCESSING,
    attempts: 1,
    maxAttempts: 5,
    nextRunAt: new Date(),
    leaseOwner: 'worker-1',
    leaseExpiresAt: new Date(Date.now() + 60_000),
    lockedAt: new Date(),
    completedAt: null,
    lastError: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  }
}

const workerConfig = {
  fromEmail: 'enquiries@gulfminerals.com',
  adminEmail: 'admin@gulfmineral.com',
  companyName: 'Gulf Minerals',
}

describe('Phase 4: Email worker idempotency, suppression, and retry classification', () => {
  const fakeDb = {} as Database

  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(emailService, 'findEmailLogByIdempotencyKey').mockResolvedValue(null)
    vi.spyOn(emailService, 'isEmailSuppressed').mockResolvedValue(false)
    vi.spyOn(emailService, 'upsertEmailLogPending').mockResolvedValue(undefined)
    vi.spyOn(emailService, 'markEmailLogSuppressed').mockResolvedValue(undefined)
    vi.spyOn(emailService, 'recordEmailSendOutcome').mockResolvedValue(undefined)
    vi.spyOn(outboxService, 'markOutboxCompleted').mockResolvedValue(undefined)
    vi.spyOn(outboxService, 'markOutboxFailed').mockResolvedValue({
      status: 'failed',
      nextRunAt: new Date(),
    })
  })

  it('skips sending when email_log already has accepted status', async () => {
    vi.spyOn(emailService, 'findEmailLogByIdempotencyKey').mockResolvedValue({
      id: 'log-1',
      status: EMAIL_LOG_STATUSES.ACCEPTED,
      providerMessageId: 're_123',
    })
    const sendMock = vi.fn()
    const adapter: EmailAdapter = { providerName: 'resend', send: sendMock }

    const result = await processEmailJob(fakeDb, makeJob(), 'worker-1', adapter, workerConfig)
    expect(result).toBe('skipped_duplicate')
    expect(sendMock).not.toHaveBeenCalled()
    expect(outboxService.markOutboxCompleted).toHaveBeenCalledTimes(1)
  })

  it('blocks sending and marks suppressed when recipient is on suppression list', async () => {
    vi.spyOn(emailService, 'isEmailSuppressed').mockResolvedValue(true)
    const sendMock = vi.fn()
    const adapter: EmailAdapter = { providerName: 'resend', send: sendMock }

    const result = await processEmailJob(fakeDb, makeJob(), 'worker-1', adapter, workerConfig)
    expect(result).toBe('suppressed')
    expect(sendMock).not.toHaveBeenCalled()
    expect(emailService.markEmailLogSuppressed).toHaveBeenCalledTimes(1)
    expect(outboxService.markOutboxCompleted).toHaveBeenCalledTimes(1)
  })

  it('persists providerMessageId and completes outbox job on accepted send', async () => {
    const adapter: EmailAdapter = {
      providerName: 'resend',
      send: vi.fn(async () => ({
        outcome: 'accepted',
        providerMessageId: 're_abc123',
        httpStatus: 200,
      })),
    }

    const result = await processEmailJob(fakeDb, makeJob(), 'worker-1', adapter, workerConfig)
    expect(result).toBe('sent')
    expect(emailService.recordEmailSendOutcome).toHaveBeenCalledWith(
      fakeDb,
      'email.lead_thank_you:22222222-2222-4222-8222-222222222222',
      expect.objectContaining({ outcome: 'accepted', providerMessageId: 're_abc123' })
    )
    expect(outboxService.markOutboxCompleted).toHaveBeenCalledTimes(1)
  })

  it('dead-letters immediately on permanent provider error', async () => {
    const adapter: EmailAdapter = {
      providerName: 'resend',
      send: vi.fn(async () => ({
        outcome: 'permanent_error',
        httpStatus: 422,
        errorMessage: 'Invalid recipient domain',
      })),
    }

    const result = await processEmailJob(fakeDb, makeJob(), 'worker-1', adapter, workerConfig)
    expect(result).toBe('dead_lettered')
    expect(outboxService.markOutboxFailed).toHaveBeenCalledWith(
      fakeDb,
      expect.objectContaining({ attempts: 5, maxAttempts: 5 }),
      'Invalid recipient domain'
    )
  })

  it('marks email_log ambiguous and schedules retry on timeout', async () => {
    const adapter: EmailAdapter = {
      providerName: 'resend',
      send: vi.fn(async () => ({
        outcome: 'ambiguous_timeout',
        errorCode: 'timeout',
        errorMessage: 'Request timed out',
      })),
    }

    const result = await processEmailJob(fakeDb, makeJob(), 'worker-1', adapter, workerConfig)
    expect(result).toBe('retried')
    expect(emailService.recordEmailSendOutcome).toHaveBeenCalledWith(
      fakeDb,
      expect.any(String),
      expect.objectContaining({ outcome: 'ambiguous_timeout' })
    )
    expect(outboxService.markOutboxFailed).toHaveBeenCalledTimes(1)
  })
})
