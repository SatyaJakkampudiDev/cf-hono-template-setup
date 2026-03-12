import { createFactory } from 'hono/factory'
import { zValidator } from '@hono/zod-validator'
import type { AppEnv } from '../../types/app.types'
import { createDb } from '../../lib/db'
import { ExampleRepository } from '../../repositories/example/example.repository'
import { ExampleService } from '../../services/example/example.service'
import {
  CreateExampleSchema,
  UpdateExampleSchema,
  ExampleQuerySchema,
} from '../../validations/example/example.validation'
import { ok, created, noContent } from '../../utils/response.util'
import { APP_MESSAGES } from '../../constants/app-messages'

const factory = createFactory<AppEnv>()

function getService(env: AppEnv['Bindings']) {
  return new ExampleService(new ExampleRepository(createDb(env)))
}

export const getAllExamples = factory.createHandlers(
  zValidator('query', ExampleQuerySchema),
  async (c) => {
    const query = c.req.valid('query')
    const data = await getService(c.env).getAll(query)
    return ok(c, data)
  },
)

export const getExampleById = factory.createHandlers(async (c) => {
  const id = c.req.param('id')
  const data = await getService(c.env).getById(id)
  return ok(c, data)
})

export const createExample = factory.createHandlers(
  zValidator('json', CreateExampleSchema),
  async (c) => {
    const body = c.req.valid('json')
    const data = await getService(c.env).create(body)
    return created(c, data)
  },
)

export const updateExample = factory.createHandlers(
  zValidator('json', UpdateExampleSchema),
  async (c) => {
    const id = c.req.param('id')
    const body = c.req.valid('json')
    const data = await getService(c.env).update(id, body)
    return ok(c, data, APP_MESSAGES.UPDATED)
  },
)

export const deleteExample = factory.createHandlers(async (c) => {
  const id = c.req.param('id')
  await getService(c.env).remove(id)
  return noContent(c)
})
