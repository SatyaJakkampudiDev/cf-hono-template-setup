import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { bearer, jwt } from 'better-auth/plugins'
import { createDb } from './db'
import type { CloudflareBindings } from '../bindings'

const cache = new WeakMap<CloudflareBindings, ReturnType<typeof betterAuth>>()

export function createAuth(env: CloudflareBindings) {
  if (cache.has(env)) return cache.get(env)!
  const auth = betterAuth({
    database: drizzleAdapter(createDb(env), { provider: 'pg' }),
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL,
    plugins: [bearer(), jwt()],
    emailAndPassword: { enabled: true },
  })
  cache.set(env, auth)
  return auth
}

export type AppAuth = ReturnType<typeof createAuth>
