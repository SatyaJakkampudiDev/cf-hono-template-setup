import { eq, and, gt, gte, lt, lte, like, ilike, isNull, isNotNull, inArray, notInArray, ne, sql } from 'drizzle-orm'
import type { AppDb } from '../lib/db'
import type { TableName, QueryOptions, InferSelect, InferInsert, InferUpdate } from '../types/db.types'
import type { AppSchema } from '../types/db.types'

export class BaseRepository<T extends TableName> {
  protected readonly table: AppSchema[T]

  constructor(
    protected readonly db: AppDb,
    tableName: T,
  ) {
    // biome-ignore lint/suspicious/noExplicitAny
    this.table = (db as any)._.schema[tableName] ?? (() => { throw new Error(`Table ${String(tableName)} not found in schema`) })()
  }

  protected buildWhere(options?: QueryOptions<T>) {
    if (!options?.where?.length) return undefined
    const conditions = options.where.map(({ column, operator, value }) => {
      // biome-ignore lint/suspicious/noExplicitAny
      const col = (this.table as any)[column as string]
      switch (operator) {
        case 'eq': return eq(col, value)
        case 'ne': return ne(col, value)
        case 'gt': return gt(col, value)
        case 'gte': return gte(col, value)
        case 'lt': return lt(col, value)
        case 'lte': return lte(col, value)
        case 'like': return like(col, value as string)
        case 'ilike': return ilike(col, value as string)
        case 'isNull': return isNull(col)
        case 'isNotNull': return isNotNull(col)
        case 'inArray': return inArray(col, value as unknown[])
        case 'notInArray': return notInArray(col, value as unknown[])
        default: return eq(col, value)
      }
    })
    return conditions.length === 1 ? conditions[0] : and(...conditions)
  }

  async findAll(options?: QueryOptions<T>): Promise<InferSelect<T>[]> {
    // biome-ignore lint/suspicious/noExplicitAny
    const query = this.db.select().from(this.table as any)
    const where = this.buildWhere(options)
    // biome-ignore lint/suspicious/noExplicitAny
    return (where ? (query as any).where(where) : query) as Promise<InferSelect<T>[]>
  }

  async findById(id: string): Promise<InferSelect<T> | null> {
    // biome-ignore lint/suspicious/noExplicitAny
    const rows = await this.db.select().from(this.table as any).where(eq((this.table as any).id, id)).limit(1)
    return (rows[0] ?? null) as InferSelect<T> | null
  }

  async create(data: InferInsert<T>): Promise<InferSelect<T>> {
    // biome-ignore lint/suspicious/noExplicitAny
    const rows = await this.db.insert(this.table as any).values(data as any).returning()
    return rows[0] as InferSelect<T>
  }

  async update(id: string, data: InferUpdate<T>): Promise<InferSelect<T> | null> {
    // biome-ignore lint/suspicious/noExplicitAny
    const rows = await this.db.update(this.table as any).set({ ...data as any, updated_at: sql`now()` }).where(eq((this.table as any).id, id)).returning()
    return (rows[0] ?? null) as InferSelect<T> | null
  }

  async delete(id: string): Promise<boolean> {
    // biome-ignore lint/suspicious/noExplicitAny
    const rows = await this.db.delete(this.table as any).where(eq((this.table as any).id, id)).returning()
    return rows.length > 0
  }

  async count(options?: QueryOptions<T>): Promise<number> {
    // biome-ignore lint/suspicious/noExplicitAny
    const query = this.db.select({ count: sql<number>`count(*)::int` }).from(this.table as any)
    const where = this.buildWhere(options)
    // biome-ignore lint/suspicious/noExplicitAny
    const rows = await (where ? (query as any).where(where) : query)
    return rows[0]?.count ?? 0
  }
}
