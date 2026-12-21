CREATE TABLE "leads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"correlation_id" uuid NOT NULL,
	"full_name" text NOT NULL,
	"business_email" text NOT NULL,
	"phone" text,
	"company" text,
	"country" text NOT NULL,
	"message" text NOT NULL,
	"consent_version" text NOT NULL,
	"consent_given_at" timestamp with time zone NOT NULL,
	"ip_hash" text,
	"user_agent" text,
	"source" text DEFAULT 'coming_soon_form' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "outbox" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"correlation_id" uuid NOT NULL,
	"lead_id" uuid NOT NULL,
	"event_type" text NOT NULL,
	"idempotency_key" text NOT NULL,
	"payload" jsonb NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"max_attempts" integer DEFAULT 5 NOT NULL,
	"next_run_at" timestamp with time zone DEFAULT now() NOT NULL,
	"lease_owner" text,
	"lease_expires_at" timestamp with time zone,
	"locked_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	"last_error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "email_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"correlation_id" uuid NOT NULL,
	"lead_id" uuid NOT NULL,
	"outbox_id" uuid,
	"template_name" text NOT NULL,
	"template_version" text NOT NULL,
	"recipient_email" text NOT NULL,
	"idempotency_key" text NOT NULL,
	"provider" text DEFAULT 'resend' NOT NULL,
	"provider_message_id" text,
	"status" text DEFAULT 'pending' NOT NULL,
	"http_status" integer,
	"error_code" text,
	"error_message" text,
	"raw_response" jsonb,
	"sent_at" timestamp with time zone,
	"delivered_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "crm_sync_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"correlation_id" uuid NOT NULL,
	"lead_id" uuid NOT NULL,
	"outbox_id" uuid,
	"crm_provider" text NOT NULL,
	"idempotency_key" text NOT NULL,
	"external_id" text,
	"operation" text DEFAULT 'upsert_lead' NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"http_status" integer,
	"error_code" text,
	"error_message" text,
	"request_payload" jsonb,
	"response_payload" jsonb,
	"synced_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "email_suppressions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"reason" text NOT NULL,
	"source_provider" text DEFAULT 'resend' NOT NULL,
	"provider_event_id" text,
	"details" jsonb,
	"suppressed_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "outbox" ADD CONSTRAINT "outbox_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "email_log" ADD CONSTRAINT "email_log_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "email_log" ADD CONSTRAINT "email_log_outbox_id_outbox_id_fk" FOREIGN KEY ("outbox_id") REFERENCES "public"."outbox"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_sync_log" ADD CONSTRAINT "crm_sync_log_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_sync_log" ADD CONSTRAINT "crm_sync_log_outbox_id_outbox_id_fk" FOREIGN KEY ("outbox_id") REFERENCES "public"."outbox"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_leads_correlation_id" ON "leads" USING btree ("correlation_id");--> statement-breakpoint
CREATE INDEX "idx_leads_business_email" ON "leads" USING btree ("business_email");--> statement-breakpoint
CREATE INDEX "idx_leads_created_at" ON "leads" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_outbox_idempotency_key" ON "outbox" USING btree ("idempotency_key");--> statement-breakpoint
CREATE INDEX "idx_outbox_status_next_run" ON "outbox" USING btree ("status","next_run_at");--> statement-breakpoint
CREATE INDEX "idx_outbox_status_lease_expires" ON "outbox" USING btree ("status","lease_expires_at");--> statement-breakpoint
CREATE INDEX "idx_outbox_correlation_id" ON "outbox" USING btree ("correlation_id");--> statement-breakpoint
CREATE INDEX "idx_outbox_lead_id" ON "outbox" USING btree ("lead_id");--> statement-breakpoint
CREATE INDEX "idx_outbox_event_type_status" ON "outbox" USING btree ("event_type","status");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_email_log_idempotency_key" ON "email_log" USING btree ("idempotency_key");--> statement-breakpoint
CREATE INDEX "idx_email_log_provider_message_id" ON "email_log" USING btree ("provider_message_id");--> statement-breakpoint
CREATE INDEX "idx_email_log_recipient_email" ON "email_log" USING btree ("recipient_email");--> statement-breakpoint
CREATE INDEX "idx_email_log_correlation_id" ON "email_log" USING btree ("correlation_id");--> statement-breakpoint
CREATE INDEX "idx_email_log_status" ON "email_log" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_crm_sync_log_idempotency_key" ON "crm_sync_log" USING btree ("idempotency_key");--> statement-breakpoint
CREATE INDEX "idx_crm_sync_log_lead_id" ON "crm_sync_log" USING btree ("lead_id");--> statement-breakpoint
CREATE INDEX "idx_crm_sync_log_external_id" ON "crm_sync_log" USING btree ("external_id");--> statement-breakpoint
CREATE INDEX "idx_crm_sync_log_correlation_id" ON "crm_sync_log" USING btree ("correlation_id");--> statement-breakpoint
CREATE INDEX "idx_crm_sync_log_status" ON "crm_sync_log" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "uq_email_suppressions_email" ON "email_suppressions" USING btree ("email");