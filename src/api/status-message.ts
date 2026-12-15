import { apiText } from '../locales/api-text'
import type { ApiTextKey } from '../locales/api-text-keys'

const STATUS_KEYS: Record<number, ApiTextKey> = {
  400: 'badRequest',
  401: 'unauthorized',
  403: 'forbidden',
  404: 'notFound',
  429: 'tooManyRequests',
}

/** 상태 코드별 기본 안내 문구 */
export function getStatusMessage(status: number): string {
  if (status >= 500) return apiText('serverError')
  return apiText(STATUS_KEYS[status] ?? 'requestFailed', { status })
}
