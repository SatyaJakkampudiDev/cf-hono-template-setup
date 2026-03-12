import type * as schema from '../db/schema'

// Auto-inferred from schema — never add manual unions here.
// To add a new table: export it from db/schema/index.ts. Types update automatically.

export type AppSchema = typeof schema
export type TableName = keyof AppSchema
export type InferSelect<T extends TableName> = AppSchema[T]['$inferSelect']
export type InferInsert<T extends TableName> = AppSchema[T]['$inferInsert']
export type InferUpdate<T extends TableName> = Partial<
  Omit<InferSelect<T>, 'id' | 'created_at' | 'updated_at'>
>

export type SortDirection = 'asc' | 'desc'

export type RelationalOperator =
  | 'eq'
  | 'ne'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'like'
  | 'ilike'
  | 'isNull'
  | 'isNotNull'
  | 'inArray'
  | 'notInArray'

export interface WhereClause<T extends TableName> {
  column: keyof InferSelect<T>
  operator: RelationalOperator
  value: unknown
}

export interface OrderByClause<T extends TableName> {
  column: keyof InferSelect<T>
  direction: SortDirection
}

export interface PaginationClause {
  page: number
  pageSize: number
}

export interface QueryOptions<T extends TableName> {
  where?: WhereClause<T>[]
  orderBy?: OrderByClause<T>[]
  pagination?: PaginationClause
}
