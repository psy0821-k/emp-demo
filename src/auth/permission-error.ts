import { ApiError, TimeoutError } from '../api/api-error'

/**
 * 권한을 확인하지 못한 원인. 어느 경우든 접근은 차단한다.
 * invalid: 응답 형식 오류, failed: 네트워크나 서버 오류 등
 */
export type PermissionErrorKind = 'unauthorized' | 'forbidden' | 'timeout' | 'invalid' | 'failed'

/** 권한 조회 함수의 실패 원인을 구분한다 */
export function toPermissionErrorKind(error: unknown): PermissionErrorKind {
  if (error instanceof TimeoutError) return 'timeout'
  if (!(error instanceof ApiError)) return 'failed'
  if (error.status === 401) return 'unauthorized'
  return error.status === 403 ? 'forbidden' : 'failed'
}
