import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { bearer, jwt } from 'better-auth/plugins'
import { drizzle } from 'drizzle-orm/neon-http'
import { neon } from '@neondatabase/serverless'
import * as schema from './src/db/schema'

// CLI-only — uses process.env (not c.env)
const sql = neon(process.env.DATABASE_URL!)
const db = drizzle(sql, { schema })

export default betterAuth({
  database: drizzleAdapter(db, { provider: 'pg' }),
  secret: process.env.BETTER_AUTH_SECRET!,
  baseURL: process.env.BETTER_AUTH_URL!,
  plugins: [bearer(), jwt()],
  emailAndPassword: { enabled: true },
})
