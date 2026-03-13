import { HTTP_STATUS } from '../constants/http-status-codes'
import { HTTP_PHRASE } from '../constants/http-status-phrases'
import { APP_MESSAGES } from '../constants/app-messages'
import { BaseException } from './base.exception'

export class ConflictException extends BaseException {
  constructor(message = APP_MESSAGES.CONFLICT) {
    super({
      message, status: HTTP_STATUS.CONFLICT, errorName: HTTP_PHRASE.CONFLICT })
  }
}
