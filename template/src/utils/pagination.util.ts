import type { PaginationMeta } from '../types/app.types'

export function buildPaginationMeta(opts: {
  total: number
  page: number
  pageSize: number
}): PaginationMeta {
  const { total, page, pageSize } = opts
  const totalPages = Math.ceil(total / pageSize)
  return {
    total_records: total,
    total_pages: totalPages,
    page_size: pageSize,
    current_page: page,
    next_page: page < totalPages ? page + 1 : null,
    prev_page: page > 1 ? page - 1 : null,
  }
}

export function getPaginationParams(query: Record<string, string | undefined>) {
  const page = Math.max(1, Number(query.page ?? 1))
  const pageSize = Math.min(100, Math.max(1, Number(query.page_size ?? 20)))
  const offset = (page - 1) * pageSize
  return { page, pageSize, offset }
}
