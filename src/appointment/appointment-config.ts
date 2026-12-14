import type { HttpClient } from '../api/types'

/** 서버 경로의 기본 앞부분. 서버가 다르면 한 곳에서 바꾼다 */
export const APPOINTMENT_PATH = '/appointments'

/** 라우터에 등록할 화면 주소 */
export const APPOINTMENT_ROUTE = '/appointments'

export interface AppointmentConnection {
  client: HttpClient
  basePath?: string | undefined
}
