import { pgTable, uuid, text, timestamp, index, uniqueIndex } from 'drizzle-orm/pg-core'

export const leads = pgTable(
  'leads',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    correlationId: uuid('correlation_id').notNull(),
    fullName: text('full_name').notNull(),
    businessEmail: text('business_email').notNull(),
    phone: text('phone'),
    company: text('company'),
    country: text('country').notNull(),
    message: text('message').notNull(),
    consentVersion: text('consent_version').notNull(),
    consentGivenAt: timestamp('consent_given_at', { withTimezone: true }).notNull(),
    ipHash: text('ip_hash'),
    userAgent: text('user_agent'),
    source: text('source').notNull().default('coming_soon_form'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('uq_leads_correlation_id').on(table.correlationId),
    index('idx_leads_business_email').on(table.businessEmail),
    index('idx_leads_created_at').on(table.createdAt),
  ]
)

export type Lead = typeof leads.$inferSelect
export type NewLead = typeof leads.$inferInsert
