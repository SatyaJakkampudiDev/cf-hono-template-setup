import { BaseRepository } from '../../db/repository'
import type { AppDb } from '../../lib/db'
// import type { InferSelect } from '../../types/db.types'

// Replace 'examples' with your actual table name from schema
export class ExampleRepository extends BaseRepository<'examples' as never> {
  constructor(db: AppDb) {
    super(db, 'examples' as never)
  }

  // Add custom queries here:
  // async findByName(name: string) { ... }
}
