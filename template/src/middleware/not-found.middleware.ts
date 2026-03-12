import type { NotFoundHandler } from 'hono'
import type { AppEnv } from '../types/app.types'
import { HTTP_STATUS } from '../constants/http-status-codes'
import { HTTP_PHRASE } from '../constants/http-status-phrases'
import { APP_MESSAGES } from '../constants/app-messages'

export const notFoundMiddleware: NotFoundHandler<AppEnv> = (c) => {
  return c.json(
    {
      success: false,
      status: HTTP_STATUS.NOT_FOUND,
      message: `Route ${c.req.method} ${c.req.path} not found.`,
      error_name: HTTP_PHRASE.NOT_FOUND,
    },
    HTTP_STATUS.NOT_FOUND,
  )
}
