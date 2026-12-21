import { and, eq, gt, sql, leads, type Database } from '@gulf-minerals/database'

export interface RateLimitConfig {
  windowMinutes: number
  maxPerIp: number
  maxPerEmail: number
}

export const DEFAULT_RATE_LIMIT: RateLimitConfig = {
  windowMinutes: 15,
  maxPerIp: 5,
  maxPerEmail: 3,
}

export interface RateLimitResult {
  allowed: boolean
  reason?: 'ip_limit_exceeded' | 'email_limit_exceeded'
  retryAfterSeconds?: number
}

/**
 * Durable PostgreSQL-backed rate limiting by IP hash and business email.
 * Safe across Cloudflare Worker isolates with zero external Redis/KV dependencies.
 */
export async function checkLeadRateLimit(
  db: Database,
  params: { ipHash: string; businessEmail: string },
  config: RateLimitConfig = DEFAULT_RATE_LIMIT
): Promise<RateLimitResult> {
  const windowStart = new Date(Date.now() - config.windowMinutes * 60 * 1000)

  const [ipResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(leads)
    .where(and(eq(leads.ipHash, params.ipHash), gt(leads.createdAt, windowStart)))

  if ((ipResult?.count ?? 0) >= config.maxPerIp) {
    return {
      allowed: false,
      reason: 'ip_limit_exceeded',
      retryAfterSeconds: config.windowMinutes * 60,
    }
  }

  const [emailResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(leads)
    .where(and(eq(leads.businessEmail, params.businessEmail), gt(leads.createdAt, windowStart)))

  if ((emailResult?.count ?? 0) >= config.maxPerEmail) {
    return {
      allowed: false,
      reason: 'email_limit_exceeded',
      retryAfterSeconds: config.windowMinutes * 60,
    }
  }

  return { allowed: true }
}
