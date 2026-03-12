import { Hono } from 'hono'
import type { AppEnv } from '../../types/app.types'
import {
  getAllExamples,
  getExampleById,
  createExample,
  updateExample,
  deleteExample,
} from '../../handlers/example/example.handlers'

const exampleRoutes = new Hono<AppEnv>()

exampleRoutes.get('/', ...getAllExamples)
exampleRoutes.get('/:id', ...getExampleById)
exampleRoutes.post('/', ...createExample)
exampleRoutes.put('/:id', ...updateExample)
exampleRoutes.delete('/:id', ...deleteExample)

export default exampleRoutes
