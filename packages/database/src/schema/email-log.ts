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

export const emailLog = pgTable(
  'email_log',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    correlationId: uuid('correlation_id').notNull(),
    leadId: uuid('lead_id')
      .notNull()
      .references(() => leads.id, { onDelete: 'cascade' }),
    outboxId: uuid('outbox_id').references(() => outbox.id, { onDelete: 'set null' }),
    templateName: text('template_name').notNull(),
    templateVersion: text('template_version').notNull(),
    recipientEmail: text('recipient_email').notNull(),
    idempotencyKey: text('idempotency_key').notNull(),
    provider: text('provider').notNull().default('resend'),
    providerMessageId: text('provider_message_id'),
    status: text('status').notNull().default('pending'),
    httpStatus: integer('http_status'),
    errorCode: text('error_code'),
    errorMessage: text('error_message'),
    rawResponse: jsonb('raw_response').$type<Record<string, unknown>>(),
    sentAt: timestamp('sent_at', { withTimezone: true }),
    deliveredAt: timestamp('delivered_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('uq_email_log_idempotency_key').on(table.idempotencyKey),
    index('idx_email_log_provider_message_id').on(table.providerMessageId),
    index('idx_email_log_recipient_email').on(table.recipientEmail),
    index('idx_email_log_correlation_id').on(table.correlationId),
    index('idx_email_log_status').on(table.status),
  ]
)

export type EmailLogRow = typeof emailLog.$inferSelect
export type NewEmailLogRow = typeof emailLog.$inferInsert
