import type { HttpClient } from '../api/types'

/** 서버 경로의 기본 앞부분. 서버가 다르면 한 곳에서 바꾼다 */
export const ATTENDANCE_PATH = '/attendance'

/** 라우터에 등록할 화면 주소 */
export const ATTENDANCE_ROUTES = {
  mine: '/attendance',
  schedule: '/attendance/schedule',
  team: '/attendance/team',
  settings: '/attendance/settings',
} as const

export interface AttendanceConnection {
  client: HttpClient
  basePath?: string | undefined
}

const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/

/** 경로에 넣어도 되는 id 형식인지 확인한다 */
export function isSafeId(id: string): boolean {
  return ID_PATTERN.test(id)
}
