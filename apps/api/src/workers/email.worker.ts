import type { Database, OutboxRow } from '@gulf-minerals/database'
import {
  EMAIL_LOG_STATUSES,
  OUTBOX_EVENT_TYPES,
  WORKER_DEFAULTS,
  leadCreatedPayloadSchema,
  type LeadCreatedPayload,
} from '@gulf-minerals/shared'
import {
  renderAdminNotification,
  renderLeadThankYou,
} from '@gulf-minerals/emails'
import type { EmailAdapter } from '../adapters/email/email.interface'
import {
  claimOutboxJobs,
  markOutboxCompleted,
  markOutboxFailed,
} from '../services/outbox.service'
import {
  findEmailLogByIdempotencyKey,
  isEmailSuppressed,
  markEmailLogSuppressed,
  recordEmailSendOutcome,
  upsertEmailLogPending,
} from '../services/email.service'

export interface RenderedEmailContent {
  subject: string
  html: string
  text: string
  templateName: string
  templateVersion: string
}

export type EmailRenderer = (
  eventType:
    | typeof OUTBOX_EVENT_TYPES.EMAIL_ADMIN_NOTIFICATION
    | typeof OUTBOX_EVENT_TYPES.EMAIL_LEAD_THANK_YOU,
  payload: LeadCreatedPayload
) => Promise<RenderedEmailContent> | RenderedEmailContent

export function createReactEmailRenderer(options: {
  companyName: string
  websiteUrl: string
}): EmailRenderer {
  return async (eventType, payload) => {
    if (eventType === OUTBOX_EVENT_TYPES.EMAIL_ADMIN_NOTIFICATION) {
      return renderAdminNotification({
        fullName: payload.fullName,
        businessEmail: payload.businessEmail,
        phone: payload.phone,
        company: payload.company,
        country: payload.country,
        message: payload.message,
        submittedAt: payload.submittedAt,
        correlationId: payload.correlationId,
      })
    }

    return renderLeadThankYou({
      fullName: payload.fullName,
      companyName: options.companyName,
      websiteUrl: options.websiteUrl,
      correlationId: payload.correlationId,
    })
  }
}

export const defaultEmailRenderer: EmailRenderer = createReactEmailRenderer({
  companyName: 'Gulf Minerals',
  websiteUrl: 'https://gulfminerals.com',
})

export interface EmailWorkerConfig {
  fromEmail: string
  adminEmail: string
  companyName?: string
  batchSize?: number
  leaseOwner?: string
}

export interface EmailWorkerResult {
  claimed: number
  sent: number
  suppressed: number
  skippedDuplicate: number
  retried: number
  deadLettered: number
}

export async function processEmailJob(
  db: Database,
  job: OutboxRow,
  leaseOwner: string,
  adapter: EmailAdapter,
  config: EmailWorkerConfig,
  renderer: EmailRenderer = defaultEmailRenderer
): Promise<'sent' | 'suppressed' | 'skipped_duplicate' | 'retried' | 'dead_lettered'> {
  const parsedPayload = leadCreatedPayloadSchema.safeParse(job.payload)
  if (!parsedPayload.success) {
    await markOutboxFailed(db, { id: job.id, attempts: job.maxAttempts, maxAttempts: job.maxAttempts }, 'Invalid email job payload')
    return 'dead_lettered'
  }

  const payload = parsedPayload.data
  const eventType = job.eventType as
    | typeof OUTBOX_EVENT_TYPES.EMAIL_ADMIN_NOTIFICATION
    | typeof OUTBOX_EVENT_TYPES.EMAIL_LEAD_THANK_YOU

  const recipientEmail =
    eventType === OUTBOX_EVENT_TYPES.EMAIL_ADMIN_NOTIFICATION
      ? config.adminEmail
      : payload.businessEmail

  const rendered = await renderer(eventType, payload)

  const existing = await findEmailLogByIdempotencyKey(db, job.idempotencyKey)
  if (
    existing &&
    (existing.status === EMAIL_LOG_STATUSES.ACCEPTED ||
      existing.status === EMAIL_LOG_STATUSES.DELIVERED ||
      existing.status === EMAIL_LOG_STATUSES.SUPPRESSED)
  ) {
    await markOutboxCompleted(db, job.id, leaseOwner)
    return 'skipped_duplicate'
  }

  const suppressed = await isEmailSuppressed(db, recipientEmail)
  if (suppressed) {
    await markEmailLogSuppressed(db, {
      correlationId: job.correlationId,
      leadId: job.leadId,
      outboxId: job.id,
      templateName: rendered.templateName,
      templateVersion: rendered.templateVersion,
      recipientEmail,
      idempotencyKey: job.idempotencyKey,
      provider: adapter.providerName,
    })
    await markOutboxCompleted(db, job.id, leaseOwner)
    return 'suppressed'
  }

  await upsertEmailLogPending(db, {
    correlationId: job.correlationId,
    leadId: job.leadId,
    outboxId: job.id,
    templateName: rendered.templateName,
    templateVersion: rendered.templateVersion,
    recipientEmail,
    idempotencyKey: job.idempotencyKey,
    provider: adapter.providerName,
  })

  const companyName = config.companyName ?? 'Gulf Minerals'
  const sendResult = await adapter.send({
    from: `${companyName} <${config.fromEmail}>`,
    to: recipientEmail,
    subject: rendered.subject,
    html: rendered.html,
    text: rendered.text,
    idempotencyKey: job.idempotencyKey,
    replyTo:
      eventType === OUTBOX_EVENT_TYPES.EMAIL_ADMIN_NOTIFICATION
        ? payload.businessEmail
        : undefined,
    headers: {
      'X-Correlation-Id': job.correlationId,
    },
  })

  await recordEmailSendOutcome(db, job.idempotencyKey, sendResult)

  if (sendResult.outcome === 'accepted') {
    await markOutboxCompleted(db, job.id, leaseOwner)
    return 'sent'
  }

  if (sendResult.outcome === 'permanent_error') {
    await markOutboxFailed(
      db,
      { id: job.id, attempts: job.maxAttempts, maxAttempts: job.maxAttempts },
      sendResult.errorMessage ?? `Permanent email error (${sendResult.httpStatus ?? 'unknown'})`
    )
    return 'dead_lettered'
  }

  const failure = await markOutboxFailed(
    db,
    job,
    sendResult.errorMessage ?? `Email delivery ${sendResult.outcome}`
  )
  return failure.status === 'dead_letter' ? 'dead_lettered' : 'retried'
}

export async function runEmailWorker(
  db: Database,
  adapter: EmailAdapter,
  config: EmailWorkerConfig,
  renderer: EmailRenderer = defaultEmailRenderer
): Promise<EmailWorkerResult> {
  const leaseOwner = config.leaseOwner ?? `email-worker-${crypto.randomUUID().slice(0, 8)}`
  const jobs = await claimOutboxJobs(db, {
    eventTypes: [
      OUTBOX_EVENT_TYPES.EMAIL_ADMIN_NOTIFICATION,
      OUTBOX_EVENT_TYPES.EMAIL_LEAD_THANK_YOU,
    ],
    batchSize: config.batchSize ?? WORKER_DEFAULTS.JOB_BATCH_SIZE,
    leaseOwner,
  })

  const stats: EmailWorkerResult = {
    claimed: jobs.length,
    sent: 0,
    suppressed: 0,
    skippedDuplicate: 0,
    retried: 0,
    deadLettered: 0,
  }

  for (const job of jobs) {
    const outcome = await processEmailJob(db, job, leaseOwner, adapter, config, renderer)
    if (outcome === 'sent') stats.sent += 1
    else if (outcome === 'suppressed') stats.suppressed += 1
    else if (outcome === 'skipped_duplicate') stats.skippedDuplicate += 1
    else if (outcome === 'retried') stats.retried += 1
    else if (outcome === 'dead_lettered') stats.deadLettered += 1
  }

  return stats
}
