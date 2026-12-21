import type { MiddlewareHandler } from 'hono'
import type { Env } from '../env'

export async function hashIdentifier(value: string, salt = 'gulf-minerals'): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${value}`)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export function extractClientIp(headers: Headers): string {
  return (
    headers.get('cf-connecting-ip') ||
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    headers.get('x-real-ip') ||
    'unknown'
  )
}

export const securityHeadersMiddleware: MiddlewareHandler<{ Bindings: Env }> = async (c, next) => {
  await next()
  c.res.headers.set('X-Content-Type-Options', 'nosniff')
  c.res.headers.set('X-Frame-Options', 'DENY')
  c.res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  c.res.headers.set('Permissions-Policy', 'geolocation=(), microphone=(), camera=()')
}

export const corsMiddleware: MiddlewareHandler<{ Bindings: Env }> = async (c, next) => {
  const allowedOrigin = c.env.WEBSITE_URL || '*'
  const requestOrigin = c.req.header('origin')
  const isDev = (c.env.ENVIRONMENT ?? 'development') === 'development'

  const originToSet =
    isDev && requestOrigin && requestOrigin.startsWith('http://localhost')
      ? requestOrigin
      : allowedOrigin

  if (c.req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': originToSet,
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, X-Correlation-Id',
        'Access-Control-Max-Age': '86400',
      },
    })
  }

  await next()
  c.res.headers.set('Access-Control-Allow-Origin', originToSet)
  c.res.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  c.res.headers.set('Access-Control-Allow-Headers', 'Content-Type, X-Correlation-Id')
}
