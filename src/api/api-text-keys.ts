export type ApiTextKey =
  | 'badRequest'
  | 'unauthorized'
  | 'forbidden'
  | 'notFound'
  | 'tooManyRequests'
  | 'serverError'
  | 'requestFailed'
  | 'network'
  | 'timeout'

/** status는 HTTP 상태 코드 */
export type ApiText = (key: ApiTextKey, values?: { status: number }) => string
