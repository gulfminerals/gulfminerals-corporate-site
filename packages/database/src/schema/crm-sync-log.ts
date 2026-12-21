import {
  pgTable,
  uuid,
  text,
  integer,
  jsonb,
  timestamp,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core'
import { leads } from './leads'
import { outbox } from './outbox'

export const crmSyncLog = pgTable(
  'crm_sync_log',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    correlationId: uuid('correlation_id').notNull(),
    leadId: uuid('lead_id')
      .notNull()
      .references(() => leads.id, { onDelete: 'cascade' }),
    outboxId: uuid('outbox_id').references(() => outbox.id, { onDelete: 'set null' }),
    crmProvider: text('crm_provider').notNull(),
    idempotencyKey: text('idempotency_key').notNull(),
    externalId: text('external_id'),
    operation: text('operation').notNull().default('upsert_lead'),
    status: text('status').notNull().default('pending'),
    attempts: integer('attempts').notNull().default(0),
    httpStatus: integer('http_status'),
    errorCode: text('error_code'),
    errorMessage: text('error_message'),
    requestPayload: jsonb('request_payload').$type<Record<string, unknown>>(),
    responsePayload: jsonb('response_payload').$type<Record<string, unknown>>(),
    syncedAt: timestamp('synced_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('uq_crm_sync_log_idempotency_key').on(table.idempotencyKey),
    index('idx_crm_sync_log_lead_id').on(table.leadId),
    index('idx_crm_sync_log_external_id').on(table.externalId),
    index('idx_crm_sync_log_correlation_id').on(table.correlationId),
    index('idx_crm_sync_log_status').on(table.status),
  ]
)

export type CrmSyncLogRow = typeof crmSyncLog.$inferSelect
export type NewCrmSyncLogRow = typeof crmSyncLog.$inferInsert
