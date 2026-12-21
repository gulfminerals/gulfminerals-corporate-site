import { and, eq, outbox, type Database, type OutboxRow } from '@gulf-minerals/database'
import {
  OUTBOX_EVENT_TYPES,
  OUTBOX_STATUSES,
  WORKER_DEFAULTS,
} from '@gulf-minerals/shared'
import {
  claimOutboxJobs,
  markOutboxFailed,
} from '../services/outbox.service'

export interface DispatcherResult {
  claimed: number
  dispatched: number
  failed: number
}

export async function dispatchSingleLeadCreatedEvent(
  db: Database,
  event: OutboxRow,
  leaseOwner: string
): Promise<void> {
  const now = new Date()

  const childJobs = [
    {
      correlationId: event.correlationId,
      leadId: event.leadId,
      eventType: OUTBOX_EVENT_TYPES.EMAIL_ADMIN_NOTIFICATION,
      idempotencyKey: `${OUTBOX_EVENT_TYPES.EMAIL_ADMIN_NOTIFICATION}:${event.leadId}`,
      payload: event.payload,
      status: OUTBOX_STATUSES.PENDING,
      attempts: 0,
      maxAttempts: WORKER_DEFAULTS.MAX_ATTEMPTS,
      nextRunAt: now,
      createdAt: now,
      updatedAt: now,
    },
    {
      correlationId: event.correlationId,
      leadId: event.leadId,
      eventType: OUTBOX_EVENT_TYPES.EMAIL_LEAD_THANK_YOU,
      idempotencyKey: `${OUTBOX_EVENT_TYPES.EMAIL_LEAD_THANK_YOU}:${event.leadId}`,
      payload: event.payload,
      status: OUTBOX_STATUSES.PENDING,
      attempts: 0,
      maxAttempts: WORKER_DEFAULTS.MAX_ATTEMPTS,
      nextRunAt: now,
      createdAt: now,
      updatedAt: now,
    },
    {
      correlationId: event.correlationId,
      leadId: event.leadId,
      eventType: OUTBOX_EVENT_TYPES.CRM_UPSERT_LEAD,
      idempotencyKey: `${OUTBOX_EVENT_TYPES.CRM_UPSERT_LEAD}:${event.leadId}`,
      payload: event.payload,
      status: OUTBOX_STATUSES.PENDING,
      attempts: 0,
      maxAttempts: WORKER_DEFAULTS.MAX_ATTEMPTS,
      nextRunAt: now,
      createdAt: now,
      updatedAt: now,
    },
  ]

  await db.transaction(async (tx) => {
    await tx
      .insert(outbox)
      .values(childJobs)
      .onConflictDoNothing({ target: outbox.idempotencyKey })

    await tx
      .update(outbox)
      .set({
        status: OUTBOX_STATUSES.COMPLETED,
        completedAt: now,
        leaseOwner: null,
        leaseExpiresAt: null,
        lastError: null,
        updatedAt: now,
      })
      .where(and(eq(outbox.id, event.id), eq(outbox.leaseOwner, leaseOwner)))
  })
}

export async function runDispatcher(
  db: Database,
  leaseOwner: string = `dispatcher-${crypto.randomUUID().slice(0, 8)}`,
  batchSize: number = WORKER_DEFAULTS.DISPATCH_BATCH_SIZE
): Promise<DispatcherResult> {
  const events = await claimOutboxJobs(db, {
    eventTypes: [OUTBOX_EVENT_TYPES.LEAD_CREATED],
    batchSize,
    leaseOwner,
  })

  let dispatched = 0
  let failed = 0

  for (const event of events) {
    try {
      await dispatchSingleLeadCreatedEvent(db, event, leaseOwner)
      dispatched += 1
    } catch (err) {
      failed += 1
      const message = err instanceof Error ? err.message : 'Dispatcher error'
      await markOutboxFailed(db, event, message)
      console.error(
        JSON.stringify({
          level: 'error',
          event: 'outbox_dispatch_failed',
          correlationId: event.correlationId,
          outboxId: event.id,
          error: message,
        })
      )
    }
  }

  return {
    claimed: events.length,
    dispatched,
    failed,
  }
}
