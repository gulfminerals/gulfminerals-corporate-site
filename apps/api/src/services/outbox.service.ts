import { and, eq, lt, sql, outbox, type Database, type OutboxRow } from '@gulf-minerals/database'
import {
  OUTBOX_STATUSES,
  WORKER_DEFAULTS,
  type OutboxEventType,
} from '@gulf-minerals/shared'

export function calculateBackoffDelaySeconds(
  attempts: number,
  baseSeconds: number = WORKER_DEFAULTS.BASE_RETRY_DELAY_SECONDS,
  maxSeconds: number = WORKER_DEFAULTS.MAX_RETRY_DELAY_SECONDS,
  randomFn: () => number = Math.random
): number {
  const exponent = Math.max(0, attempts - 1)
  const raw = Math.min(maxSeconds, baseSeconds * Math.pow(2, exponent))
  const jitter = Math.floor(raw * 0.25 * randomFn())
  return Math.min(maxSeconds, raw + jitter)
}

export interface ClaimJobsOptions {
  eventTypes: OutboxEventType[]
  batchSize?: number
  leaseOwner: string
  leaseDurationSeconds?: number
}

/**
 * Atomically claims eligible outbox jobs using PostgreSQL FOR UPDATE SKIP LOCKED.
 * Also reclaims expired leases from crashed workers.
 */
export async function claimOutboxJobs(
  db: Database,
  options: ClaimJobsOptions
): Promise<OutboxRow[]> {
  const batchSize = options.batchSize ?? WORKER_DEFAULTS.DISPATCH_BATCH_SIZE
  const leaseDuration = options.leaseDurationSeconds ?? WORKER_DEFAULTS.LEASE_DURATION_SECONDS

  if (options.eventTypes.length === 0) return []

  const eventTypeArraySql = sql`ARRAY[${sql.join(
    options.eventTypes.map((et) => sql`${et}`),
    sql`, `
  )}]::text[]`

  const result = await db.execute(sql`
    WITH claimed AS (
      SELECT id
      FROM outbox
      WHERE event_type = ANY(${eventTypeArraySql})
        AND (
          (status IN (${OUTBOX_STATUSES.PENDING}, ${OUTBOX_STATUSES.FAILED}) AND next_run_at <= NOW())
          OR (status = ${OUTBOX_STATUSES.PROCESSING} AND lease_expires_at < NOW())
        )
      ORDER BY next_run_at ASC, created_at ASC
      LIMIT ${batchSize}
      FOR UPDATE SKIP LOCKED
    )
    UPDATE outbox
    SET
      status = ${OUTBOX_STATUSES.PROCESSING},
      lease_owner = ${options.leaseOwner},
      lease_expires_at = NOW() + (${leaseDuration} * INTERVAL '1 second'),
      locked_at = NOW(),
      attempts = attempts + 1,
      updated_at = NOW()
    FROM claimed
    WHERE outbox.id = claimed.id
    RETURNING
      outbox.id,
      outbox.correlation_id AS "correlationId",
      outbox.lead_id AS "leadId",
      outbox.event_type AS "eventType",
      outbox.idempotency_key AS "idempotencyKey",
      outbox.payload,
      outbox.status,
      outbox.attempts,
      outbox.max_attempts AS "maxAttempts",
      outbox.next_run_at AS "nextRunAt",
      outbox.lease_owner AS "leaseOwner",
      outbox.lease_expires_at AS "leaseExpiresAt",
      outbox.locked_at AS "lockedAt",
      outbox.completed_at AS "completedAt",
      outbox.last_error AS "lastError",
      outbox.created_at AS "createdAt",
      outbox.updated_at AS "updatedAt"
  `)

  return (result.rows ?? []) as unknown as OutboxRow[]
}

export async function markOutboxCompleted(
  db: Database,
  jobId: string,
  leaseOwner: string
): Promise<void> {
  const now = new Date()
  await db
    .update(outbox)
    .set({
      status: OUTBOX_STATUSES.COMPLETED,
      completedAt: now,
      leaseOwner: null,
      leaseExpiresAt: null,
      lastError: null,
      updatedAt: now,
    })
    .where(and(eq(outbox.id, jobId), eq(outbox.leaseOwner, leaseOwner)))
}

export async function markOutboxFailed(
  db: Database,
  job: Pick<OutboxRow, 'id' | 'attempts' | 'maxAttempts'>,
  errorMessage: string,
  randomFn: () => number = Math.random
): Promise<{ status: 'failed' | 'dead_letter'; nextRunAt: Date }> {
  const now = new Date()
  const exhausted = job.attempts >= job.maxAttempts

  if (exhausted) {
    await db
      .update(outbox)
      .set({
        status: OUTBOX_STATUSES.DEAD_LETTER,
        leaseOwner: null,
        leaseExpiresAt: null,
        lastError: errorMessage.slice(0, 2000),
        updatedAt: now,
      })
      .where(eq(outbox.id, job.id))

    return { status: 'dead_letter', nextRunAt: now }
  }

  const delaySeconds = calculateBackoffDelaySeconds(
    job.attempts,
    WORKER_DEFAULTS.BASE_RETRY_DELAY_SECONDS,
    WORKER_DEFAULTS.MAX_RETRY_DELAY_SECONDS,
    randomFn
  )
  const nextRunAt = new Date(now.getTime() + delaySeconds * 1000)

  await db
    .update(outbox)
    .set({
      status: OUTBOX_STATUSES.FAILED,
      nextRunAt,
      leaseOwner: null,
      leaseExpiresAt: null,
      lastError: errorMessage.slice(0, 2000),
      updatedAt: now,
    })
    .where(eq(outbox.id, job.id))

  return { status: 'failed', nextRunAt }
}

/**
 * Reconciles stale processing jobs whose leases have expired without completion.
 * Exhausted jobs are moved to dead_letter; remaining jobs are reset to failed for immediate retry.
 */
export async function reconcileStaleOutboxJobs(db: Database): Promise<{
  requeued: number
  deadLettered: number
}> {
  const now = new Date()
  const staleJobs = await db
    .select({
      id: outbox.id,
      attempts: outbox.attempts,
      maxAttempts: outbox.maxAttempts,
    })
    .from(outbox)
    .where(and(eq(outbox.status, OUTBOX_STATUSES.PROCESSING), lt(outbox.leaseExpiresAt, now)))

  let requeued = 0
  let deadLettered = 0

  for (const job of staleJobs) {
    if (job.attempts >= job.maxAttempts) {
      await db
        .update(outbox)
        .set({
          status: OUTBOX_STATUSES.DEAD_LETTER,
          leaseOwner: null,
          leaseExpiresAt: null,
          lastError: 'Lease expired after maximum attempts',
          updatedAt: now,
        })
        .where(eq(outbox.id, job.id))
      deadLettered += 1
    } else {
      await db
        .update(outbox)
        .set({
          status: OUTBOX_STATUSES.FAILED,
          nextRunAt: now,
          leaseOwner: null,
          leaseExpiresAt: null,
          lastError: 'Lease expired; requeued by reconciliation',
          updatedAt: now,
        })
        .where(eq(outbox.id, job.id))
      requeued += 1
    }
  }

  return { requeued, deadLettered }
}
