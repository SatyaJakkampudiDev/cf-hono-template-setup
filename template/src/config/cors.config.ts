import type { CloudflareBindings } from '../bindings'

export function getCorsOrigins(env: CloudflareBindings): string[] {
  const origins: Record<string, string[]> = {
    production: [
      'https://yourdomain.com',
      // Add your production origins here
    ],
    staging: [
      'https://staging.yourdomain.com',
    ],
    development: ['*'],
  }
  return origins[env.APP_ENV] ?? ['*']
}
