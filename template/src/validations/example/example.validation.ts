import { z } from 'zod'

export const CreateExampleSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(1000).optional(),
})

export const UpdateExampleSchema = CreateExampleSchema.partial()

export const ExampleQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().optional(),
})

export type CreateExampleInput = z.infer<typeof CreateExampleSchema>
export type UpdateExampleInput = z.infer<typeof UpdateExampleSchema>
export type ExampleQueryInput = z.infer<typeof ExampleQuerySchema>
