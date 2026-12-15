import type { ParsedApiError } from '../types/api-types'

/** 오류 문구를 화면 언어에 맞춘다. 다국어가 없으면 그대로 쓴다 */
export function localizeError(_status: number, parsed: ParsedApiError): ParsedApiError {
  return parsed
}
