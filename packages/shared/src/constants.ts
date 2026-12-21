export const OUTBOX_EVENT_TYPES = {
  LEAD_CREATED: 'lead.created',
  EMAIL_ADMIN_NOTIFICATION: 'email.admin_notification',
  EMAIL_LEAD_THANK_YOU: 'email.lead_thank_you',
  CRM_UPSERT_LEAD: 'crm.upsert_lead',
} as const

export type OutboxEventType = (typeof OUTBOX_EVENT_TYPES)[keyof typeof OUTBOX_EVENT_TYPES]

export const OUTBOX_STATUSES = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
  DEAD_LETTER: 'dead_letter',
} as const

export type OutboxStatus = (typeof OUTBOX_STATUSES)[keyof typeof OUTBOX_STATUSES]

export const EMAIL_LOG_STATUSES = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  DELIVERED: 'delivered',
  BOUNCED: 'bounced',
  COMPLAINED: 'complained',
  SUPPRESSED: 'suppressed',
  FAILED: 'failed',
  AMBIGUOUS: 'ambiguous',
} as const

export type EmailLogStatus = (typeof EMAIL_LOG_STATUSES)[keyof typeof EMAIL_LOG_STATUSES]

export const CRM_SYNC_STATUSES = {
  PENDING: 'pending',
  SYNCED: 'synced',
  FAILED: 'failed',
  DEAD_LETTER: 'dead_letter',
} as const

export type CrmSyncStatus = (typeof CRM_SYNC_STATUSES)[keyof typeof CRM_SYNC_STATUSES]

export const SUPPRESSION_REASONS = {
  HARD_BOUNCE: 'hard_bounce',
  COMPLAINT: 'complaint',
  MANUAL: 'manual',
  UNSUBSCRIBE: 'unsubscribe',
} as const

export type SuppressionReason = (typeof SUPPRESSION_REASONS)[keyof typeof SUPPRESSION_REASONS]

export const CONSENT_VERSION = '2026-01-v1'

export const EMAIL_TEMPLATES = {
  ADMIN_NOTIFICATION: 'admin_notification_v1',
  LEAD_THANK_YOU: 'lead_thank_you_v1',
} as const

export const WORKER_DEFAULTS = {
  DISPATCH_BATCH_SIZE: 10,
  JOB_BATCH_SIZE: 10,
  LEASE_DURATION_SECONDS: 60,
  MAX_ATTEMPTS: 5,
  BASE_RETRY_DELAY_SECONDS: 30,
  MAX_RETRY_DELAY_SECONDS: 3600,
} as const
