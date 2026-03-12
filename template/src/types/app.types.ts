import type { Context } from 'hono'
import type { RequestIdVariables } from 'hono/request-id'
import type { TimingVariables } from 'hono/timing'
import type { CloudflareBindings } from '../bindings'

export type AppVariables = RequestIdVariables &
  TimingVariables & {
    userId?: string
    sessionId?: string
  }

export type AppEnv = {
  Bindings: CloudflareBindings
  Variables: AppVariables
}

export type AppContext = Context<AppEnv>

export interface PaginationMeta {
  total_records: number
  total_pages: number
  page_size: number
  current_page: number
  next_page: number | null
  prev_page: number | null
}

export interface ApiSuccessResponse<T = unknown> {
  success: true
  status: number
  message: string
  data: T
}

export interface ApiErrorResponse {
  success: false
  status: number
  message: string
  error_name: string
  errors?: Record<string, string[]>
  request_id?: string
}

export interface ApiPaginatedResponse<T = unknown> {
  success: true
  status: number
  message: string
  data: T[]
  pagination: PaginationMeta
}
