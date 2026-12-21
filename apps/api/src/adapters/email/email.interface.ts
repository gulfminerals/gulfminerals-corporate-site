export interface EmailSendInput {
  from: string
  to: string
  subject: string
  html: string
  text: string
  idempotencyKey: string
  replyTo?: string
  headers?: Record<string, string>
}

export type EmailSendOutcome =
  | 'accepted'
  | 'retryable_error'
  | 'permanent_error'
  | 'ambiguous_timeout'

export interface EmailSendResult {
  outcome: EmailSendOutcome
  providerMessageId?: string
  httpStatus?: number
  errorCode?: string
  errorMessage?: string
  rawResponse?: Record<string, unknown>
}

export interface EmailAdapter {
  readonly providerName: string
  send(input: EmailSendInput): Promise<EmailSendResult>
}
