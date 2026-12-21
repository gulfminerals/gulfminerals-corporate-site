import { Hono } from 'hono'
import { createPoolDb } from '@gulf-minerals/database'
import type { Env } from './env'
import { corsMiddleware, securityHeadersMiddleware } from './middleware/security'
import { createLeadsRouter, type LeadsRouteDeps } from './routes/leads'
import { createMetricsRouter, type MetricsRouteDeps } from './routes/metrics'
import { createWebhookRouter, type WebhookRouteDeps } from './webhooks/email.webhook'
import { ResendAdapter } from './adapters/email/resend.adapter'
import { NoopCrmAdapter, RestCrmAdapter, parseCrmFieldMap } from './adapters/crm/crm.adapter'
import { reconcileStaleOutboxJobs } from './services/outbox.service'
import { logEvent, reportErrorToSentry } from './services/logger.service'
import { runDispatcher } from './workers/dispatcher'
import { createReactEmailRenderer, runEmailWorker } from './workers/email.worker'
import { runCrmWorker } from './workers/crm.worker'

export function createApp(deps?: {
  leads?: LeadsRouteDeps
  webhooks?: WebhookRouteDeps
  metrics?: MetricsRouteDeps
}): Hono<{ Bindings: Env }> {
  const app = new Hono<{ Bindings: Env }>()

  app.use('*', securityHeadersMiddleware)
  app.use('/api/*', corsMiddleware)

  app.get('/health', (c) => {
    return c.json({
      status: 'ok',
      service: 'gulf-minerals-api',
      environment: c.env.ENVIRONMENT ?? 'development',
      timestamp: new Date().toISOString(),
    })
  })

  const leadsRouter = createLeadsRouter(deps?.leads)
  app.route('/api/leads', leadsRouter)
  app.route('/api/enquiry', leadsRouter)
  app.route('/api/webhooks', createWebhookRouter(deps?.webhooks))
  app.route('/api/metrics', createMetricsRouter(deps?.metrics))

  app.onError((err, c) => {
    const correlationId = c.req.header('x-correlation-id')
    logEvent('error', 'unhandled_api_error', {
      correlationId,
      path: c.req.path,
      error: err.message,
    })
    c.executionCtx?.waitUntil(
      reportErrorToSentry({
        dsn: c.env.SENTRY_DSN,
        error: err,
        correlationId,
        environment: c.env.ENVIRONMENT,
      })
    )
    return c.json({ error: 'Internal server error', correlationId }, 500)
  })

  return app
}

const app = createApp()

export default {
  fetch: app.fetch,
  async scheduled(_controller: ScheduledController, env: Env, _ctx: ExecutionContext): Promise<void> {
    if (!env.DATABASE_URL) return
    const { db, pool } = createPoolDb(env.DATABASE_URL)
    try {
      await reconcileStaleOutboxJobs(db)
      await runDispatcher(db)

      if (env.RESEND_API_KEY) {
        const emailAdapter = new ResendAdapter({ apiKey: env.RESEND_API_KEY })
        const renderer = createReactEmailRenderer({
          companyName: env.COMPANY_NAME || 'Gulf Minerals',
          websiteUrl: env.WEBSITE_URL || 'https://gulfminerals.com',
        })
        await runEmailWorker(
          db,
          emailAdapter,
          {
            fromEmail: env.FROM_EMAIL,
            adminEmail: env.ADMIN_EMAIL,
            companyName: env.COMPANY_NAME || 'Gulf Minerals',
          },
          renderer
        )
      }

      const crmAdapter =
        env.CRM_PROVIDER !== 'none' && env.CRM_API_URL
          ? new RestCrmAdapter({
              providerName: env.CRM_PROVIDER,
              apiUrl: env.CRM_API_URL,
              apiKey: env.CRM_API_KEY,
              fieldMap: parseCrmFieldMap(env.CRM_FIELD_MAP_JSON),
            })
          : new NoopCrmAdapter()

      await runCrmWorker(db, crmAdapter)
    } finally {
      await pool.end()
    }
  },
}
