import { apiText } from '../locales/api-text'
import type { ParsedApiError } from '../types/api-types'

/** 서버가 2xx가 아닌 상태 코드로 응답했을 때 던지는 에러 */
export class ApiError extends Error {
  readonly status: number
  /** 서버가 보낸 응답 본문. JSON이면 파싱한 값, 아니면 문자열. 로그로 새지 않게 직렬화에서 빠진다 */
  declare readonly body: unknown
  readonly parsed: ParsedApiError

  constructor(status: number, body: unknown, parsed: ParsedApiError) {
    super(parsed.message)
    this.name = 'ApiError'
    this.status = status
    Object.defineProperty(this, 'body', { value: body, enumerable: false })
    this.parsed = parsed
  }
}

/** 응답 자체를 받지 못했을 때(네트워크 끊김 등) 던지는 에러 */
export class NetworkError extends Error {
  readonly parsed: ParsedApiError

  constructor(cause: unknown, message = apiText('network')) {
    super(message, { cause })
    this.name = 'NetworkError'
    this.parsed = { message }
  }
}

/** 시간 제한 안에 응답을 받지 못했을 때 던지는 에러. 서버가 요청을 처리했는지는 알 수 없다 */
export class TimeoutError extends NetworkError {
  constructor(cause: unknown) {
    super(cause, apiText('timeout'))
    this.name = 'TimeoutError'
  }
}

/** AbortSignal로 취소된 요청인지 확인한다. 취소는 오류로 취급하지 않는 경우가 많다 */
export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}
