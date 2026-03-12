import { HTTP_STATUS } from '../constants/http-status-codes'
import { HTTP_PHRASE } from '../constants/http-status-phrases'
import { APP_MESSAGES } from '../constants/app-messages'
import { BaseException } from './base.exception'

export class NotFoundException extends BaseException {
  constructor(message = APP_MESSAGES.NOT_FOUND) {
    super({ message, status: HTTP_STATUS.NOT_FOUND, errorName: HTTP_PHRASE.NOT_FOUND })
  }
}
