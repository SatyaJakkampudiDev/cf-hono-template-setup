import { HTTP_STATUS } from '../constants/http-status-codes'
import { HTTP_PHRASE } from '../constants/http-status-phrases'
import { APP_MESSAGES } from '../constants/app-messages'
import { BaseException } from './base.exception'

export class ForbiddenException extends BaseException {
  constructor(message = APP_MESSAGES.FORBIDDEN) {
    super({ message, status: HTTP_STATUS.FORBIDDEN, errorName: HTTP_PHRASE.FORBIDDEN })
  }
}
