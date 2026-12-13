import type { HttpClient } from '../api/types'

/** 서버 경로의 기본 앞부분. 서버가 다르면 `basePath`로 한 곳에서 바꾼다 */
export const DEFAULT_BASE_PATH = '/employees'

/** 소속 부서 선택 상자가 쓰는 부서 목록 경로의 기본값 */
export const DEFAULT_DEPARTMENTS_PATH = '/departments'

/** 직급 선택지가 쓰는 직급 목록 경로의 기본값 */
export const DEFAULT_POSITIONS_PATH = '/positions'

/** 퇴사 처리가 입사일과 비교할 때 읽는 직원 항목 이름 */
export const JOINED_AT_KEY = 'joinedAt'

export interface EmployeeApiOptions {
  basePath?: string | undefined
}

/** 직원 화면이 쓰는 서버 연결 */
export interface EmployeeConnection extends EmployeeApiOptions {
  client: HttpClient
  /** 소속 부서 선택과 부서 필터가 쓰는 서버 경로. 서버가 다르면 한 곳에서 바꾼다 */
  departmentsPath?: string | undefined
  /** 직급을 목록에서 고를 때 쓰는 서버 경로 */
  positionsPath?: string | undefined
}

/** 라우터에 등록할 화면 주소. 앱의 주소 체계에 맞게 한 곳에서 바꾼다 */
export const EMPLOYEE_ROUTE_PATTERNS = {
  list: '/employees',
  create: '/employees/new',
  detail: '/employees/:employeeId',
  edit: '/employees/:employeeId/edit',
} as const

/** 화면 주소의 직원 id 자리 이름 */
export const EMPLOYEE_ID_PARAM = 'employeeId'

/** 서버가 정하는 직원 id의 허용 형식. 경로에 넣기 전에 확인한다 */
const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/

/** 경로나 요청에 넣어도 되는 id 형식인지 확인한다. 주소에서 읽은 값은 이 확인을 거친 뒤에 쓴다 */
export function isSafeId(id: string): boolean {
  return ID_PATTERN.test(id)
}

/** 앞부분과 뒷부분 사이에 `/`가 하나만 오게 잇는다. id가 허용 형식이 아니면 요청을 만들지 않고 오류를 던진다 */
export function employeePath(basePath: string | undefined, id?: string, tail?: string): string {
  const root = (basePath ?? DEFAULT_BASE_PATH).replace(/\/+$/, '')
  if (id === undefined) return root
  if (!ID_PATTERN.test(id)) throw new Error('직원 id 형식이 올바르지 않습니다.')
  return [root, encodeURIComponent(id), tail].filter((part) => part !== undefined).join('/')
}

/** 직원 화면 주소. id는 형식을 확인해 인코딩한다 */
export function employeeRoute(kind: 'list' | 'create'): string
export function employeeRoute(kind: 'detail' | 'edit', id: string): string
export function employeeRoute(kind: keyof typeof EMPLOYEE_ROUTE_PATTERNS, id?: string): string {
  const pattern = EMPLOYEE_ROUTE_PATTERNS[kind]
  if (id === undefined) return pattern
  if (!ID_PATTERN.test(id)) throw new Error('직원 id 형식이 올바르지 않습니다.')
  return pattern.replace(`:${EMPLOYEE_ID_PARAM}`, encodeURIComponent(id))
}
