const REDACTED_KEYS = new Set([
  'password',
  'apikey',
  'api_key',
  'authorization',
  'token',
  'secret',
  'database_url',
  'resend_api_key',
  'resend_webhook_secret',
  'turnstile_secret_key',
  'crm_api_key',
  'message',
  'phone',
])

export function maskEmail(email: string): string {
  const [local, domain] = email.split('@')
  if (!local || !domain) return '***'
  const prefix = local.slice(0, 1)
  return `${prefix}***@${domain}`
}

export function sanitizeLogMeta(
  meta: Record<string, unknown>
): Record<string, unknown> {
  const sanitized: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(meta)) {
    const lower = key.toLowerCase()
    if (REDACTED_KEYS.has(lower)) {
      sanitized[key] = '[REDACTED]'
    } else if (
      (lower.includes('email') || lower === 'to' || lower === 'from') &&
      typeof value === 'string' &&
      value.includes('@')
    ) {
      sanitized[key] = maskEmail(value)
    } else if (value && typeof value === 'object' && !Array.isArray(value)) {
      sanitized[key] = sanitizeLogMeta(value as Record<string, unknown>)
    } else {
      sanitized[key] = value
    }
  }
  return sanitized
}

export function logEvent(
  level: 'info' | 'warn' | 'error',
  event: string,
  meta: Record<string, unknown> = {}
): void {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    event,
    ...sanitizeLogMeta(meta),
  }
  const serialized = JSON.stringify(entry)
  if (level === 'error') console.error(serialized)
  else if (level === 'warn') console.warn(serialized)
  else console.info(serialized)
}

/**
 * Lightweight Sentry HTTP envelope reporter compatible with Cloudflare Workers.
 */
export async function reportErrorToSentry(params: {
  dsn?: string
  error: unknown
  correlationId?: string
  environment?: string
  tags?: Record<string, string>
  fetchFn?: typeof fetch
}): Promise<boolean> {
  const { dsn, error, correlationId, environment = 'production', tags, fetchFn = fetch } = params
  if (!dsn) return false

  let parsed: URL
  try {
    parsed = new URL(dsn)
  } catch {
    return false
  }

  const publicKey = parsed.username
  const projectId = parsed.pathname.replace(/^\//, '')
  if (!publicKey || !projectId) return false

  const storeUrl = `${parsed.protocol}//${parsed.host}/api/${projectId}/store/`
  const errObj = error instanceof Error ? error : new Error(String(error))

  try {
    const res = await fetchFn(storeUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Sentry-Auth': `Sentry sentry_version=7, sentry_key=${publicKey}, sentry_client=gulf-minerals-worker/1.0`,
      },
      body: JSON.stringify({
        event_id: crypto.randomUUID().replace(/-/g, ''),
        timestamp: Math.floor(Date.now() / 1000),
        platform: 'javascript',
        environment,
        level: 'error',
        tags: {
          ...tags,
          ...(correlationId ? { correlation_id: correlationId } : {}),
        },
        exception: {
          values: [
            {
              type: errObj.name,
              value: errObj.message,
            },
          ],
        },
      }),
    })
    return res.ok
  } catch {
    return false
  }
}
