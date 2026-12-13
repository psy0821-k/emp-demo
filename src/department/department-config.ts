import type { HttpClient } from '../api/types'

/** 서버 경로의 기본 앞부분. 서버가 다르면 `basePath`로 한 곳에서 바꾼다 */
export const DEFAULT_BASE_PATH = '/departments'

export interface DepartmentApiOptions {
  basePath?: string | undefined
}

/** 소속 직원 보기가 쓰는 직원 목록 경로의 기본값 */
export const DEFAULT_EMPLOYEES_PATH = '/employees'

/** 직급, 직책 목록 경로의 기본값 */
export const DEFAULT_POSITIONS_PATH = '/positions'

/** 부서 화면이 쓰는 서버 연결 */
export interface DepartmentConnection extends DepartmentApiOptions {
  client: HttpClient
  /** 소속 직원 보기와 직급·직책 관리가 쓰는 서버 경로. 서버가 다르면 한 곳에서 바꾼다 */
  employeesPath?: string | undefined
  positionsPath?: string | undefined
}

/** 서버가 정하는 부서 id의 허용 형식. 경로에 넣기 전에 확인한다 */
const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/

/** 앞부분과 뒷부분 사이에 `/`가 하나만 오게 잇는다. id가 허용 형식이 아니면 요청을 만들지 않고 오류를 던진다 */
export function departmentPath(basePath: string | undefined, id?: string, tail?: string): string {
  const root = (basePath ?? DEFAULT_BASE_PATH).replace(/\/+$/, '')
  if (id === undefined) return root
  if (!ID_PATTERN.test(id)) throw new Error('부서 id 형식이 올바르지 않습니다.')
  return [root, encodeURIComponent(id), tail].filter((part) => part !== undefined).join('/')
}
