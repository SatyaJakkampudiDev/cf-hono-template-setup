import type { ExampleRepository } from '../../repositories/example/example.repository'
import type { CreateExampleInput, UpdateExampleInput, ExampleQueryInput } from '../../validations/example/example.validation'
import { NotFoundException } from '../../exceptions/not-found.exception'

export class ExampleService {
  constructor(private readonly repo: ExampleRepository) {}

  async getAll(query: ExampleQueryInput) {
    return this.repo.findAll()
  }

  async getById(id: string) {
    const item = await this.repo.findById(id)
    if (!item) throw new NotFoundException()
    return item
  }

  async create(data: CreateExampleInput) {
    return this.repo.create(data as never)
  }

  async update(id: string, data: UpdateExampleInput) {
    const item = await this.repo.update(id, data as never)
    if (!item) throw new NotFoundException()
    return item
  }

  async remove(id: string) {
    const deleted = await this.repo.delete(id)
    if (!deleted) throw new NotFoundException()
  }
}
