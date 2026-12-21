import { eq, crmSyncLog, type Database, type OutboxRow } from '@gulf-minerals/database'
import {
  CRM_SYNC_STATUSES,
  OUTBOX_EVENT_TYPES,
  WORKER_DEFAULTS,
  leadCreatedPayloadSchema,
} from '@gulf-minerals/shared'
import type { CrmAdapter } from '../adapters/crm/crm.interface'
import {
  claimOutboxJobs,
  markOutboxCompleted,
  markOutboxFailed,
} from '../services/outbox.service'

export interface CrmWorkerResult {
  claimed: number
  synced: number
  skippedDuplicate: number
  retried: number
  deadLettered: number
}

export async function findCrmSyncByIdempotencyKey(
  db: Database,
  idempotencyKey: string
): Promise<{ id: string; status: string; externalId: string | null } | null> {
  const rows = await db
    .select({
      id: crmSyncLog.id,
      status: crmSyncLog.status,
      externalId: crmSyncLog.externalId,
    })
    .from(crmSyncLog)
    .where(eq(crmSyncLog.idempotencyKey, idempotencyKey))
    .limit(1)

  return rows[0] ?? null
}

export async function processCrmJob(
  db: Database,
  job: OutboxRow,
  leaseOwner: string,
  adapter: CrmAdapter
): Promise<'synced' | 'skipped_duplicate' | 'retried' | 'dead_lettered'> {
  const parsedPayload = leadCreatedPayloadSchema.safeParse(job.payload)
  if (!parsedPayload.success) {
    await markOutboxFailed(
      db,
      { id: job.id, attempts: job.maxAttempts, maxAttempts: job.maxAttempts },
      'Invalid CRM job payload'
    )
    return 'dead_lettered'
  }

  const existing = await findCrmSyncByIdempotencyKey(db, job.idempotencyKey)
  if (existing && existing.status === CRM_SYNC_STATUSES.SYNCED) {
    await markOutboxCompleted(db, job.id, leaseOwner)
    return 'skipped_duplicate'
  }

  const now = new Date()
  const payload = parsedPayload.data

  await db
    .insert(crmSyncLog)
    .values({
      correlationId: job.correlationId,
      leadId: job.leadId,
      outboxId: job.id,
      crmProvider: adapter.providerName,
      idempotencyKey: job.idempotencyKey,
      operation: 'upsert_lead',
      status: CRM_SYNC_STATUSES.PENDING,
      attempts: job.attempts,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: crmSyncLog.idempotencyKey,
      set: {
        outboxId: job.id,
        attempts: job.attempts,
        updatedAt: now,
      },
    })

  const result = await adapter.upsertLead({
    ...payload,
    idempotencyKey: job.idempotencyKey,
  })

  if (result.outcome === 'synced') {
    await db
      .update(crmSyncLog)
      .set({
        status: CRM_SYNC_STATUSES.SYNCED,
        externalId: result.externalId ?? null,
        httpStatus: result.httpStatus ?? 200,
        errorCode: null,
        errorMessage: null,
        requestPayload: result.requestPayload ?? null,
        responsePayload: result.responsePayload ?? null,
        syncedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(crmSyncLog.idempotencyKey, job.idempotencyKey))

    if (result.externalId && adapter.addActivity) {
      try {
        await adapter.addActivity({
          externalLeadId: result.externalId,
          correlationId: job.correlationId,
          subject: 'Website Urgent Enquiry',
          body: payload.message,
          occurredAt: payload.submittedAt,
        })
      } catch (err) {
        console.warn(
          JSON.stringify({
            level: 'warn',
            event: 'crm_activity_failed',
            correlationId: job.correlationId,
            error: err instanceof Error ? err.message : 'Activity error',
          })
        )
      }
    }

    await markOutboxCompleted(db, job.id, leaseOwner)
    return 'synced'
  }

  if (result.outcome === 'permanent_error') {
    await db
      .update(crmSyncLog)
      .set({
        status: CRM_SYNC_STATUSES.DEAD_LETTER,
        httpStatus: result.httpStatus ?? null,
        errorCode: result.errorCode ?? null,
        errorMessage: result.errorMessage ?? null,
        requestPayload: result.requestPayload ?? null,
        responsePayload: result.responsePayload ?? null,
        updatedAt: new Date(),
      })
      .where(eq(crmSyncLog.idempotencyKey, job.idempotencyKey))

    await markOutboxFailed(
      db,
      { id: job.id, attempts: job.maxAttempts, maxAttempts: job.maxAttempts },
      result.errorMessage ?? 'Permanent CRM error'
    )
    return 'dead_lettered'
  }

  const failure = await markOutboxFailed(
    db,
    job,
    result.errorMessage ?? 'Retryable CRM error'
  )

  await db
    .update(crmSyncLog)
    .set({
      status:
        failure.status === 'dead_letter'
          ? CRM_SYNC_STATUSES.DEAD_LETTER
          : CRM_SYNC_STATUSES.FAILED,
      httpStatus: result.httpStatus ?? null,
      errorCode: result.errorCode ?? null,
      errorMessage: result.errorMessage ?? null,
      requestPayload: result.requestPayload ?? null,
      responsePayload: result.responsePayload ?? null,
      updatedAt: new Date(),
    })
    .where(eq(crmSyncLog.idempotencyKey, job.idempotencyKey))

  return failure.status === 'dead_letter' ? 'dead_lettered' : 'retried'
}

export async function runCrmWorker(
  db: Database,
  adapter: CrmAdapter,
  options?: { batchSize?: number; leaseOwner?: string }
): Promise<CrmWorkerResult> {
  const leaseOwner = options?.leaseOwner ?? `crm-worker-${crypto.randomUUID().slice(0, 8)}`
  const jobs = await claimOutboxJobs(db, {
    eventTypes: [OUTBOX_EVENT_TYPES.CRM_UPSERT_LEAD],
    batchSize: options?.batchSize ?? WORKER_DEFAULTS.JOB_BATCH_SIZE,
    leaseOwner,
  })

  const stats: CrmWorkerResult = {
    claimed: jobs.length,
    synced: 0,
    skippedDuplicate: 0,
    retried: 0,
    deadLettered: 0,
  }

  for (const job of jobs) {
    const outcome = await processCrmJob(db, job, leaseOwner, adapter)
    if (outcome === 'synced') stats.synced += 1
    else if (outcome === 'skipped_duplicate') stats.skippedDuplicate += 1
    else if (outcome === 'retried') stats.retried += 1
    else if (outcome === 'dead_lettered') stats.deadLettered += 1
  }

  return stats
}
