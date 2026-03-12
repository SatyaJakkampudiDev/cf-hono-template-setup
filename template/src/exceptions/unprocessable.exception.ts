import { HTTP_STATUS } from '../constants/http-status-codes'
import { HTTP_PHRASE } from '../constants/http-status-phrases'
import { APP_MESSAGES } from '../constants/app-messages'
import { BaseException } from './base.exception'

export class UnprocessableException extends BaseException {
  constructor(
    errors: Record<string, string[]>,
    message = APP_MESSAGES.VALIDATION_ERROR,
  ) {
    super({
      message,
      status: HTTP_STATUS.UNPROCESSABLE_ENTITY,
      errorName: HTTP_PHRASE.UNPROCESSABLE_ENTITY,
      errors,
    })
  }
}
