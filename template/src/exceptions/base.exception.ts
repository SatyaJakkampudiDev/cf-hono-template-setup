import type { HttpStatusCode } from '../constants/http-status-codes'
import type { HttpPhrase } from '../constants/http-status-phrases'

export interface ExceptionPayload {
  message: string
  status: HttpStatusCode
  errorName: HttpPhrase
  errors?: Record<string, string[]>
}

export class BaseException extends Error {
  public readonly status: HttpStatusCode
  public readonly errorName: HttpPhrase
  public readonly errors?: Record<string, string[]>

  constructor({ message, status, errorName, errors }: ExceptionPayload) {
    super(message)
    this.name = this.constructor.name
    this.status = status
    this.errorName = errorName
    this.errors = errors
  }
}
