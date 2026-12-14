import type { HttpClient } from '../api/types'

/** 서버 경로의 기본값. 서버가 다르면 한 곳에서 바꾼다 */
export const BOARD_PATH = '/board'

/** 라우터에 등록할 화면 주소 */
export const BOARD_ROUTES = { list: '/board', detail: '/board/:id' } as const

export interface BoardConnection {
  client: HttpClient
}
