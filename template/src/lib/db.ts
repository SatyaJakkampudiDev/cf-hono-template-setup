import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from '../db/schema'
import type { CloudflareBindings } from '../bindings'

const cache = new WeakMap<CloudflareBindings, ReturnType<typeof drizzle>>()

export function createDb(env: CloudflareBindings) {
  if (cache.has(env)) return cache.get(env)!
  const sql = neon(env.DATABASE_URL)
  const db = drizzle(sql, { schema })
  cache.set(env, db)
  return db
}

export type AppDb = ReturnType<typeof createDb>
