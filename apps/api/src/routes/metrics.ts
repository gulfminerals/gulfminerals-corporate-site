import { Hono } from 'hono'
import {
  createPoolDb,
  sql,
  leads,
  outbox,
  emailLog,
  crmSyncLog,
  type Database,
} from '@gulf-minerals/database'
import type { Env } from '../env'

export interface SystemMetrics {
  leadsReceived: number
  outbox: Record<string, number>
  emails: Record<string, number>
  crm: Record<string, number>
  avgProcessingLatencyMs: number | null
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return diff === 0
}

export async function collectSystemMetrics(db: Database): Promise<SystemMetrics> {
  const [leadCountRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(leads)

  const outboxRows = await db
    .select({ status: outbox.status, count: sql<number>`count(*)::int` })
    .from(outbox)
    .groupBy(outbox.status)

  const emailRows = await db
    .select({ status: emailLog.status, count: sql<number>`count(*)::int` })
    .from(emailLog)
    .groupBy(emailLog.status)

  const crmRows = await db
    .select({ status: crmSyncLog.status, count: sql<number>`count(*)::int` })
    .from(crmSyncLog)
    .groupBy(crmSyncLog.status)

  const [latencyRow] = await db
    .select({
      avgMs: sql<number | null>`avg(extract(epoch from (completed_at - created_at)) * 1000)::float`,
    })
    .from(outbox)
    .where(sql`completed_at IS NOT NULL`)

  const toMap = (rows: Array<{ status: string; count: number }>) => {
    const acc: Record<string, number> = {}
    for (const r of rows) acc[r.status] = r.count
    return acc
  }

  return {
    leadsReceived: leadCountRow?.count ?? 0,
    outbox: toMap(outboxRows),
    emails: toMap(emailRows),
    crm: toMap(crmRows),
    avgProcessingLatencyMs: latencyRow?.avgMs ? Math.round(latencyRow.avgMs) : null,
  }
}

export interface MetricsRouteDeps {
  createDb?: (databaseUrl: string) => { db: Database; pool: { end: () => Promise<void> } }
  collectMetrics?: (db: Database) => Promise<SystemMetrics>
}

export function createMetricsRouter(deps: MetricsRouteDeps = {}): Hono<{ Bindings: Env }> {
  const router = new Hono<{ Bindings: Env }>()
  const getDb = deps.createDb ?? createPoolDb
  const gather = deps.collectMetrics ?? collectSystemMetrics

  router.get('/', async (c) => {
    const expectedToken = c.env.METRICS_API_TOKEN
    if (!expectedToken) {
      return c.json({ error: 'Metrics endpoint disabled' }, 403)
    }

    const authHeader = c.req.header('authorization') ?? ''
    const providedToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : ''

    if (!providedToken || !constantTimeEqual(providedToken, expectedToken)) {
      return c.json({ error: 'Unauthorized' }, 401)
    }

    if (!c.env.DATABASE_URL) {
      return c.json({ error: 'Database not configured' }, 500)
    }

    const { db, pool } = getDb(c.env.DATABASE_URL)
    try {
      const metrics = await gather(db)
      return c.json({
        timestamp: new Date().toISOString(),
        metrics,
      })
    } finally {
      await pool.end()
    }
  })

  return router
}
