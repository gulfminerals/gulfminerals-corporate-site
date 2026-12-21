import { leads, outbox, type Database } from '@gulf-minerals/database'
import {
  OUTBOX_EVENT_TYPES,
  OUTBOX_STATUSES,
  WORKER_DEFAULTS,
  type LeadCreatedPayload,
  type LeadSubmissionInput,
} from '@gulf-minerals/shared'

export interface CreateLeadParams {
  input: LeadSubmissionInput
  ipHash: string
  userAgent: string | null
  correlationId?: string
}

export interface CreateLeadResult {
  leadId: string
  correlationId: string
  createdAt: Date
}

/**
 * Atomically persists a lead and its `lead.created` outbox event in one PostgreSQL transaction.
 * Never performs synchronous email or CRM network calls.
 */
export async function createLeadWithOutbox(
  db: Database,
  params: CreateLeadParams
): Promise<CreateLeadResult> {
  const correlationId = params.correlationId ?? crypto.randomUUID()
  const leadId = crypto.randomUUID()
  const now = new Date()

  const payload: LeadCreatedPayload = {
    leadId,
    correlationId,
    fullName: params.input.fullName,
    businessEmail: params.input.businessEmail,
    phone: params.input.phone || null,
    company: params.input.company || null,
    country: params.input.country,
    message: params.input.message,
    consentVersion: params.input.consentVersion,
    consentGivenAt: now.toISOString(),
    submittedAt: now.toISOString(),
  }

  await db.transaction(async (tx) => {
    await tx.insert(leads).values({
      id: leadId,
      correlationId,
      fullName: params.input.fullName,
      businessEmail: params.input.businessEmail,
      phone: params.input.phone || null,
      company: params.input.company || null,
      country: params.input.country,
      message: params.input.message,
      consentVersion: params.input.consentVersion,
      consentGivenAt: now,
      ipHash: params.ipHash,
      userAgent: params.userAgent,
      source: 'coming_soon_form',
      createdAt: now,
      updatedAt: now,
    })

    await tx.insert(outbox).values({
      correlationId,
      leadId,
      eventType: OUTBOX_EVENT_TYPES.LEAD_CREATED,
      idempotencyKey: `${OUTBOX_EVENT_TYPES.LEAD_CREATED}:${leadId}`,
      payload,
      status: OUTBOX_STATUSES.PENDING,
      attempts: 0,
      maxAttempts: WORKER_DEFAULTS.MAX_ATTEMPTS,
      nextRunAt: now,
      createdAt: now,
      updatedAt: now,
    })
  })

  return { leadId, correlationId, createdAt: now }
}
