import type { HttpClient } from '../api/types'

/** 서버 경로의 기본 앞부분. 서버가 다르면 `basePath`로 한 곳에서 바꾼다 */
export const DEFAULT_BASE_PATH = '/admin-accounts'
export const DEFAULT_PAGE_SIZE = 20

export interface AdminAccountApiOptions {
  basePath?: string | undefined
}

/** 관리자 계정 화면이 쓰는 서버 연결 */
export interface AdminAccountConnection extends AdminAccountApiOptions {
  client: HttpClient
}

/** 앞부분과 뒷부분 사이에 `/`가 하나만 오게 잇는다 */
export function adminAccountPath(basePath: string | undefined, tail = ''): string {
  const root = (basePath ?? DEFAULT_BASE_PATH).replace(/\/+$/, '')
  return tail === '' ? root : `${root}/${tail}`
}
