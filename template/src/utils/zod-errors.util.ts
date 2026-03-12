import type { ZodError } from 'zod'

export function formatZodErrors(err: ZodError): Record<string, string[]> {
  return err.errors.reduce<Record<string, string[]>>((acc, issue) => {
    const key = issue.path.join('.') || '_root'
    acc[key] = [...(acc[key] ?? []), issue.message]
    return acc
  }, {})
}
