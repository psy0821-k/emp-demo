import { ApiError } from '../api/api-error'
import { authText } from '../locales/auth-text'

/** 자격 증명이 거절된 응답. 어떤 이유인지는 화면에서 구분하지 않는다 */
const REJECTED_STATUSES = [400, 401, 403, 404, 422]

/** 로그인 실패. 서버가 보낸 문구는 계정 존재 여부를 드러낼 수 있어 쓰지 않는다 */
export class LoginError extends Error {
  readonly status: number
  readonly parsed: { message: string }

  constructor(status: number, message: string) {
    super(message)
    this.name = 'LoginError'
    this.status = status
    this.parsed = { message }
  }
}

function messageFor(status: number): string {
  if (status === 429) return authText('tooManyAttempts')
  return authText(REJECTED_STATUSES.includes(status) ? 'invalidCredentials' : 'loginUnavailable')
}

/** API 오류만 일반화한다. 네트워크 오류와 인증 서비스 오류는 이미 정해진 문구를 쓴다 */
export function toLoginError(error: unknown): unknown {
  return error instanceof ApiError ? new LoginError(error.status, messageFor(error.status)) : error
}
