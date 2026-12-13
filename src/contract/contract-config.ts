import type { HttpClient } from '../api/types'

/** 서버 경로의 기본값. 서버가 다르면 한 곳에서 바꾼다 */
export const CONTRACT_PATH = '/contracts'

/** 라우터에 등록할 화면 주소 */
export const CONTRACT_ROUTES = { list: '/contracts', detail: '/contracts/:id' } as const

export interface ContractConnection {
  client: HttpClient
}

const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/

/** 경로에 넣어도 되는 id 형식인지 확인한다 */
export function isSafeId(id: string): boolean {
  return ID_PATTERN.test(id)
}

/** 경로의 id 조각. 형식이 다르면 요청을 보내지 않는다 */
export function segment(id: string): string {
  if (!isSafeId(id)) throw new Error('id 형식이 올바르지 않습니다.')
  return encodeURIComponent(id)
}
