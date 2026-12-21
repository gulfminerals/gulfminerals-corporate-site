export interface Env {
  DATABASE_URL: string
  RESEND_API_KEY?: string
  RESEND_WEBHOOK_SECRET?: string
  TURNSTILE_SECRET_KEY?: string
  ADMIN_EMAIL: string
  FROM_EMAIL: string
  COMPANY_NAME: string
  WEBSITE_URL: string
  CRM_PROVIDER: string
  CRM_API_URL?: string
  CRM_API_KEY?: string
  CRM_FIELD_MAP_JSON?: string
  SENTRY_DSN?: string
  METRICS_API_TOKEN?: string
  ENVIRONMENT?: string
  IP_HASH_SALT?: string
}
