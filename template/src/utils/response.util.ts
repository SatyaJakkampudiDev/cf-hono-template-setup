import type { Context } from 'hono'
import type { AppEnv, PaginationMeta } from '../types/app.types'
import { HTTP_STATUS } from '../constants/http-status-codes'
import { APP_MESSAGES } from '../constants/app-messages'

export function ok<T>(c: Context<AppEnv>, data: T, message = APP_MESSAGES.FETCHED) {
  return c.json({ success: true, status: HTTP_STATUS.OK, message, data }, HTTP_STATUS.OK)
}

export function created<T>(c: Context<AppEnv>, data: T, message = APP_MESSAGES.CREATED) {
  return c.json({ success: true, status: HTTP_STATUS.CREATED, message, data }, HTTP_STATUS.CREATED)
}

export function noContent(c: Context<AppEnv>) {
  return c.body(null, HTTP_STATUS.NO_CONTENT)
}

export function paginated<T>(
  c: Context<AppEnv>,
  data: T[],
  pagination: PaginationMeta,
  message = APP_MESSAGES.FETCHED,
) {
  return c.json({ success: true, status: HTTP_STATUS.OK, message, data, pagination }, HTTP_STATUS.OK)
}
