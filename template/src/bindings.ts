export interface CloudflareBindings {
  APP_ENV: 'development' | 'staging' | 'production'
  APP_NAME: string
  API_VERSION: string
  DATABASE_URL: string
  BETTER_AUTH_SECRET: string
  BETTER_AUTH_URL: string
  // SESSION_KV: KVNamespace
  // DB: D1Database
  // STORAGE: R2Bucket
}
