import { createMiddleware } from 'hono/factory'
import { z } from 'zod'
import type { AppEnv } from '../types/app.types'
import { BaseException } from '../exceptions/base.exception'
import { HTTP_STATUS } from '../constants/http-status-codes'
import { HTTP_PHRASE } from '../constants/http-status-phrases'

const EnvSchema = z.object({
  APP_ENV: z.enum(['development', 'staging', 'production']),
  APP_NAME: z.string().min(1),
  API_VERSION: z.string().min(1),
  DATABASE_URL: z.string().url(),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.string().url(),
})

export const envMiddleware = createMiddleware<AppEnv>(async (c, next) => {
  const result = EnvSchema.safeParse(c.env)
  if (!result.success) {
    const missing = result.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ')
    throw new BaseException({
      message: `Missing or invalid environment variables: ${missing}`,
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      errorName: HTTP_PHRASE.INTERNAL_SERVER_ERROR,
    })
  }
  await next()
})
