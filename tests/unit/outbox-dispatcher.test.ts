import { describe, it, expect, vi } from 'vitest'
import {
  calculateBackoffDelaySeconds,
  markOutboxFailed,
} from '../../apps/api/src/services/outbox.service'
import { dispatchSingleLeadCreatedEvent } from '../../apps/api/src/workers/dispatcher'
import { OUTBOX_EVENT_TYPES, OUTBOX_STATUSES } from '@gulf-minerals/shared'
import type { Database, OutboxRow } from '@gulf-minerals/database'

describe('Phase 3: Outbox backoff, dead-lettering, and dispatcher', () => {
  it('computes exponential backoff with jitter capped at maxDelay', () => {
    expect(calculateBackoffDelaySeconds(1, 30, 3600, () => 0)).toBe(30)
    expect(calculateBackoffDelaySeconds(2, 30, 3600, () => 0)).toBe(60)
    expect(calculateBackoffDelaySeconds(3, 30, 3600, () => 1)).toBe(150) // 120 + 25% = 150
    expect(calculateBackoffDelaySeconds(10, 30, 3600, () => 1)).toBe(3600)
  })

  it('transitions job to dead_letter when attempts >= maxAttempts', async () => {
    const setMock = vi.fn(() => ({ where: vi.fn(async () => {}) }))
    const fakeDb = { update: vi.fn(() => ({ set: setMock })) } as unknown as Database

    const result = await markOutboxFailed(
      fakeDb,
      { id: 'job-1', attempts: 5, maxAttempts: 5 },
      'Resend 503'
    )

    expect(result.status).toBe(OUTBOX_STATUSES.DEAD_LETTER)
    expect(setMock).toHaveBeenCalledWith(
      expect.objectContaining({
        status: OUTBOX_STATUSES.DEAD_LETTER,
        leaseOwner: null,
        leaseExpiresAt: null,
      })
    )
  })

  it('schedules retry when attempts < maxAttempts', async () => {
    const setMock = vi.fn(() => ({ where: vi.fn(async () => {}) }))
    const fakeDb = { update: vi.fn(() => ({ set: setMock })) } as unknown as Database

    const result = await markOutboxFailed(
      fakeDb,
      { id: 'job-2', attempts: 1, maxAttempts: 5 },
      'Temporary network error',
      () => 0
    )

    expect(result.status).toBe(OUTBOX_STATUSES.FAILED)
    expect(setMock).toHaveBeenCalledWith(
      expect.objectContaining({
        status: OUTBOX_STATUSES.FAILED,
        lastError: 'Temporary network error',
      })
    )
  })

  it('fans out three independent jobs with idempotency keys on lead.created', async () => {
    const insertedValues: unknown[] = []
    const onConflictDoNothing = vi.fn(async () => {})
    const valuesMock = vi.fn((vals: unknown[]) => {
      insertedValues.push(...vals)
      return { onConflictDoNothing }
    })
    const updateWhereMock = vi.fn(async () => {})
    const updateSetMock = vi.fn(() => ({ where: updateWhereMock }))

    const fakeTx = {
      insert: vi.fn(() => ({ values: valuesMock })),
      update: vi.fn(() => ({ set: updateSetMock })),
    }
    const fakeDb = {
      transaction: vi.fn(async (fn: (tx: typeof fakeTx) => Promise<void>) => fn(fakeTx)),
    } as unknown as Database

    const event: OutboxRow = {
      id: 'outbox-1',
      correlationId: 'corr-1',
      leadId: 'lead-1',
      eventType: OUTBOX_EVENT_TYPES.LEAD_CREATED,
      idempotencyKey: 'lead.created:lead-1',
      payload: { leadId: 'lead-1' },
      status: OUTBOX_STATUSES.PROCESSING,
      attempts: 1,
      maxAttempts: 5,
      nextRunAt: new Date(),
      leaseOwner: 'dispatcher-1',
      leaseExpiresAt: new Date(Date.now() + 60_000),
      lockedAt: new Date(),
      completedAt: null,
      lastError: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    await dispatchSingleLeadCreatedEvent(fakeDb, event, 'dispatcher-1')

    expect(insertedValues).toHaveLength(3)
    const keys = (insertedValues as Array<{ eventType: string; idempotencyKey: string }>).map(
      (j) => j.idempotencyKey
    )
    expect(keys).toEqual([
      'email.admin_notification:lead-1',
      'email.lead_thank_you:lead-1',
      'crm.upsert_lead:lead-1',
    ])
    expect(onConflictDoNothing).toHaveBeenCalledTimes(1)
    expect(updateSetMock).toHaveBeenCalledWith(
      expect.objectContaining({ status: OUTBOX_STATUSES.COMPLETED })
    )
  })
})
