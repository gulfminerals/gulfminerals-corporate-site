import { pgTable, uuid, text, jsonb, timestamp, uniqueIndex } from 'drizzle-orm/pg-core'

export const emailSuppressions = pgTable(
  'email_suppressions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    email: text('email').notNull(),
    reason: text('reason').notNull(),
    sourceProvider: text('source_provider').notNull().default('resend'),
    providerEventId: text('provider_event_id'),
    details: jsonb('details').$type<Record<string, unknown>>(),
    suppressedAt: timestamp('suppressed_at', { withTimezone: true }).defaultNow().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('uq_email_suppressions_email').on(table.email)]
)

export type EmailSuppressionRow = typeof emailSuppressions.$inferSelect
export type NewEmailSuppressionRow = typeof emailSuppressions.$inferInsert
