export interface LeadInput {
  leadId: string
  correlationId: string
  fullName: string
  businessEmail: string
  phone: string | null
  company: string | null
  country: string
  message: string
  consentVersion: string
  consentGivenAt: string
  submittedAt: string
  idempotencyKey: string
}

export interface ActivityInput {
  externalLeadId: string
  correlationId: string
  subject: string
  body: string
  occurredAt: string
}

export type CrmOutcome = 'synced' | 'retryable_error' | 'permanent_error'

export interface CrmResult {
  outcome: CrmOutcome
  externalId?: string
  httpStatus?: number
  errorCode?: string
  errorMessage?: string
  requestPayload?: Record<string, unknown>
  responsePayload?: Record<string, unknown>
}

export interface CrmAdapter {
  readonly providerName: string
  upsertLead(input: LeadInput): Promise<CrmResult>
  addActivity?(input: ActivityInput): Promise<void>
}
