import type { HttpClient } from '../api/types'

/** 서버 경로의 기본값. 서버가 다르면 한 곳에서 바꾼다 */
export const SUPPLY_PATH = '/supplies'

/** 라우터에 등록할 화면 주소 */
export const SUPPLY_ROUTE = '/supplies'

export interface SupplyConnection {
  client: HttpClient
}

const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/

/** 경로에 넣어도 되는 id 형식인지 확인한다 */
export function isSafeId(id: string): boolean {
  return ID_PATTERN.test(id)
}
