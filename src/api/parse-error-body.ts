import { getStatusMessage } from './status-message'
import type { ParsedApiError } from '../types/api-types'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** 필드마다 첫 번째 문구만 남긴다 */
function parseFieldErrors(value: unknown): Record<string, string> | undefined {
  if (!isRecord(value)) return undefined
  const entries = Object.entries(value).flatMap(([field, message]) => {
    const first: unknown = Array.isArray(message) ? message[0] : message
    return typeof first === 'string' ? [[field, first] as const] : []
  })
  return entries.length === 0 ? undefined : Object.fromEntries(entries)
}

/** 번역 키로 써도 다른 키를 가리키지 못하는 글자만 받는다 */
const CODE_PATTERN = /^[A-Za-z0-9_-]{1,64}$/

export function readErrorCode(body: unknown): string | undefined {
  if (!isRecord(body)) return undefined
  const code = body['code']
  return typeof code === 'string' && CODE_PATTERN.test(code) ? code : undefined
}

/** 기본 오류 형식({ message, code?, fieldErrors? })을 해석한다. 모양이 달라도 던지지 않는다 */
export function parseErrorBody(status: number, body: unknown): ParsedApiError {
  const fallback = getStatusMessage(status)
  if (!isRecord(body)) return { message: fallback }
  const message = body['message']
  return {
    message: typeof message === 'string' && message !== '' ? message : fallback,
    code: readErrorCode(body),
    fieldErrors: parseFieldErrors(body['fieldErrors']),
  }
}
