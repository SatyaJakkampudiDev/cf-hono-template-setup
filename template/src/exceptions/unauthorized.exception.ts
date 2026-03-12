import { HTTP_STATUS } from '../constants/http-status-codes'
import { HTTP_PHRASE } from '../constants/http-status-phrases'
import { APP_MESSAGES } from '../constants/app-messages'
import { BaseException } from './base.exception'

export class UnauthorizedException extends BaseException {
  constructor(message = APP_MESSAGES.UNAUTHORIZED) {
    super({ message, status: HTTP_STATUS.UNAUTHORIZED, errorName: HTTP_PHRASE.UNAUTHORIZED })
  }
}
