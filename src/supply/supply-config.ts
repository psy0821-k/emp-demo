import type { HttpClient } from '../api/types'

/** 서버 경로의 기본값. 서버가 다르면 한 곳에서 바꾼다 */
export const SUPPLY_PATH = '/supplies'

/** 라우터에 등록할 화면 주소 */
export const SUPPLY_ROUTE = '/supplies'

export interface SupplyConnection {
  client: HttpClient
}
