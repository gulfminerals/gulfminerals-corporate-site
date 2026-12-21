import { eq, emailLog, emailSuppressions, type Database } from '@gulf-minerals/database'
import { EMAIL_LOG_STATUSES } from '@gulf-minerals/shared'
import type { EmailAdapter, EmailSendResult } from '../adapters/email/email.interface'

export async function isEmailSuppressed(db: Database, email: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase()
  const rows = await db
    .select({ id: emailSuppressions.id })
    .from(emailSuppressions)
    .where(eq(emailSuppressions.email, normalized))
    .limit(1)
  return rows.length > 0
}

export async function findEmailLogByIdempotencyKey(
  db: Database,
  idempotencyKey: string
): Promise<{ id: string; status: string; providerMessageId: string | null } | null> {
  const rows = await db
    .select({
      id: emailLog.id,
      status: emailLog.status,
      providerMessageId: emailLog.providerMessageId,
    })
    .from(emailLog)
    .where(eq(emailLog.idempotencyKey, idempotencyKey))
    .limit(1)

  return rows[0] ?? null
}

export interface RecordEmailAttemptParams {
  correlationId: string
  leadId: string
  outboxId: string
  templateName: string
  templateVersion: string
  recipientEmail: string
  idempotencyKey: string
  provider: string
}

export async function upsertEmailLogPending(
  db: Database,
  params: RecordEmailAttemptParams
): Promise<void> {
  const now = new Date()
  await db
    .insert(emailLog)
    .values({
      correlationId: params.correlationId,
      leadId: params.leadId,
      outboxId: params.outboxId,
      templateName: params.templateName,
      templateVersion: params.templateVersion,
      recipientEmail: params.recipientEmail.trim().toLowerCase(),
      idempotencyKey: params.idempotencyKey,
      provider: params.provider,
      status: EMAIL_LOG_STATUSES.PENDING,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: emailLog.idempotencyKey,
      set: {
        outboxId: params.outboxId,
        updatedAt: now,
      },
    })
}

export async function markEmailLogSuppressed(
  db: Database,
  params: RecordEmailAttemptParams
): Promise<void> {
  const now = new Date()
  await db
    .insert(emailLog)
    .values({
      correlationId: params.correlationId,
      leadId: params.leadId,
      outboxId: params.outboxId,
      templateName: params.templateName,
      templateVersion: params.templateVersion,
      recipientEmail: params.recipientEmail.trim().toLowerCase(),
      idempotencyKey: params.idempotencyKey,
      provider: params.provider,
      status: EMAIL_LOG_STATUSES.SUPPRESSED,
      errorCode: 'suppressed_recipient',
      errorMessage: 'Recipient address is on the suppression list',
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: emailLog.idempotencyKey,
      set: {
        status: EMAIL_LOG_STATUSES.SUPPRESSED,
        errorCode: 'suppressed_recipient',
        errorMessage: 'Recipient address is on the suppression list',
        updatedAt: now,
      },
    })
}

export async function recordEmailSendOutcome(
  db: Database,
  idempotencyKey: string,
  result: EmailSendResult
): Promise<void> {
  const now = new Date()

  if (result.outcome === 'accepted') {
    await db
      .update(emailLog)
      .set({
        status: EMAIL_LOG_STATUSES.ACCEPTED,
        providerMessageId: result.providerMessageId ?? null,
        httpStatus: result.httpStatus ?? 200,
        rawResponse: result.rawResponse ?? null,
        errorCode: null,
        errorMessage: null,
        sentAt: now,
        updatedAt: now,
      })
      .where(eq(emailLog.idempotencyKey, idempotencyKey))
    return
  }

  const nextStatus =
    result.outcome === 'ambiguous_timeout'
      ? EMAIL_LOG_STATUSES.AMBIGUOUS
      : EMAIL_LOG_STATUSES.FAILED

  await db
    .update(emailLog)
    .set({
      status: nextStatus,
      httpStatus: result.httpStatus ?? null,
      errorCode: result.errorCode ?? null,
      errorMessage: result.errorMessage ?? null,
      rawResponse: result.rawResponse ?? null,
      updatedAt: now,
    })
    .where(eq(emailLog.idempotencyKey, idempotencyKey))
}

export function classifyHttpEmailError(status: number): 'retryable_error' | 'permanent_error' {
  if (status === 429 || status >= 500) {
    return 'retryable_error'
  }
  return 'permanent_error'
}

export type { EmailAdapter }
