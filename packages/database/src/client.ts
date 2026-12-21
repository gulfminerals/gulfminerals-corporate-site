import { Pool, neon } from '@neondatabase/serverless'
import { drizzle as drizzleServerless, type NeonDatabase } from 'drizzle-orm/neon-serverless'
import { drizzle as drizzleHttp, type NeonHttpDatabase } from 'drizzle-orm/neon-http'
import * as schema from './schema/index'

export type Database = NeonDatabase<typeof schema>
export type HttpDatabase = NeonHttpDatabase<typeof schema>

/**
 * Creates a transactional Drizzle client backed by Neon's WebSocket Pool.
 * Call `pool.end()` after request/cron completion in Cloudflare Workers.
 */
export function createPoolDb(databaseUrl: string): { db: Database; pool: Pool } {
  const pool = new Pool({ connectionString: databaseUrl })
  const db = drizzleServerless(pool, { schema })
  return { db, pool }
}

/**
 * Creates a lightweight HTTP Drizzle client for single-statement queries.
 */
export function createHttpDb(databaseUrl: string): HttpDatabase {
  const sql = neon(databaseUrl)
  return drizzleHttp(sql, { schema })
}
