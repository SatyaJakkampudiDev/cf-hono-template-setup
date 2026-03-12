import type { ErrorHandler } from 'hono'
import type { AppEnv } from '../types/app.types'
import { BaseException } from '../exceptions/base.exception'
import { HTTP_STATUS } from '../constants/http-status-codes'
import { HTTP_PHRASE } from '../constants/http-status-phrases'
import { APP_MESSAGES } from '../constants/app-messages'

export const errorMiddleware: ErrorHandler<AppEnv> = (err, c) => {
  const requestId = c.get('requestId')

  if (err instanceof BaseException) {
    return c.json(
      {
        success: false,
        status: err.status,
        message: err.message,
        error_name: err.errorName,
        ...(err.errors && { errors: err.errors }),
        ...(requestId && { request_id: requestId }),
      },
      err.status,
    )
  }

  console.error('[Unhandled Error]', err)

  return c.json(
    {
      success: false,
      status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      message: APP_MESSAGES.INTERNAL_ERROR,
      error_name: HTTP_PHRASE.INTERNAL_SERVER_ERROR,
      ...(requestId && { request_id: requestId }),
    },
    HTTP_STATUS.INTERNAL_SERVER_ERROR,
  )
}
