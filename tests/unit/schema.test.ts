import { describe, it, expect } from 'vitest'
import { getTableName } from 'drizzle-orm'
import {
  leads,
  outbox,
  emailLog,
  crmSyncLog,
  emailSuppressions,
} from '@gulf-minerals/database'
import {
  OUTBOX_EVENT_TYPES,
  OUTBOX_STATUSES,
  EMAIL_LOG_STATUSES,
  CRM_SYNC_STATUSES,
  SUPPRESSION_REASONS,
  CONSENT_VERSION,
  EMAIL_TEMPLATES,
} from '@gulf-minerals/shared'

describe('Phase 1: Database schema and shared constants', () => {
  it('defines all five required PostgreSQL tables', () => {
    expect(getTableName(leads)).toBe('leads')
    expect(getTableName(outbox)).toBe('outbox')
    expect(getTableName(emailLog)).toBe('email_log')
    expect(getTableName(crmSyncLog)).toBe('crm_sync_log')
    expect(getTableName(emailSuppressions)).toBe('email_suppressions')
  })

  it('includes required columns on leads and outbox', () => {
    expect(leads.correlationId).toBeDefined()
    expect(leads.consentVersion).toBeDefined()
    expect(leads.consentGivenAt).toBeDefined()
    expect(leads.createdAt).toBeDefined()
    expect(leads.updatedAt).toBeDefined()

    expect(outbox.idempotencyKey).toBeDefined()
    expect(outbox.leaseOwner).toBeDefined()
    expect(outbox.leaseExpiresAt).toBeDefined()
    expect(outbox.attempts).toBeDefined()
    expect(outbox.maxAttempts).toBeDefined()
    expect(outbox.nextRunAt).toBeDefined()
  })

  it('exposes consistent event types, statuses, and template versions', () => {
    expect(OUTBOX_EVENT_TYPES.LEAD_CREATED).toBe('lead.created')
    expect(OUTBOX_EVENT_TYPES.EMAIL_ADMIN_NOTIFICATION).toBe('email.admin_notification')
    expect(OUTBOX_EVENT_TYPES.EMAIL_LEAD_THANK_YOU).toBe('email.lead_thank_you')
    expect(OUTBOX_EVENT_TYPES.CRM_UPSERT_LEAD).toBe('crm.upsert_lead')

    expect(OUTBOX_STATUSES.DEAD_LETTER).toBe('dead_letter')
    expect(EMAIL_LOG_STATUSES.AMBIGUOUS).toBe('ambiguous')
    expect(CRM_SYNC_STATUSES.SYNCED).toBe('synced')
    expect(SUPPRESSION_REASONS.HARD_BOUNCE).toBe('hard_bounce')
    expect(CONSENT_VERSION).toBeTruthy()
    expect(EMAIL_TEMPLATES.ADMIN_NOTIFICATION).toBe('admin_notification_v1')
    expect(EMAIL_TEMPLATES.LEAD_THANK_YOU).toBe('lead_thank_you_v1')
  })
})
