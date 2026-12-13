import type { HttpClient } from '../api/types'

/** 서버 경로의 기본값. 서버가 다르면 한 곳에서 바꾼다 */
export const MAINTENANCE_PATH = '/maintenance'

/** 라우터에 등록할 화면 주소 */
export const MAINTENANCE_ROUTES = { requests: '/maintenance', checks: '/maintenance-checks' } as const

export interface MaintenanceConnection {
  client: HttpClient
}

const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/

/** 경로에 넣어도 되는 id 형식인지 확인한다 */
export function isSafeId(id: string): boolean {
  return ID_PATTERN.test(id)
}
