import { CARD_AREA_IDS, HR_STATE_VERSION, POSITION_KINDS } from './hr-types'
import type { CardAreaId, HrCardRow, HrDepartment, HrEmployee, HrHistoryEvent, HrPosition, HrState, PositionKind } from './hr-types'

export const MAX_PAGE_SIZE = 100
const DEFAULT_PAGE_SIZE = 10
/** 서버가 정하는 id의 허용 형식. 경로와 쿼리에 들어온 id는 이 확인을 거쳐 쓴다 */
const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export const isValidId = (value: string): boolean => ID_PATTERN.test(value)

/** 실제로 있는 날짜인지(2026-02-30 같은 값은 아니다) */
export function isValidDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false
  const time = Date.parse(`${value}T00:00:00Z`)
  return !Number.isNaN(time) && new Date(time).toISOString().slice(0, 10) === value
}

/** 부서의 응답 한 줄. 소속 인원은 직접 소속된 재직자 수다 */
export function toDepartmentResponse(state: HrState, department: HrDepartment) {
  const memberCount = state.employees.filter((employee) => employee.departmentId === department.id && employee.status === 'active').length
  return { id: department.id, parentId: department.parentId, name: department.name, active: department.active, memberCount, leader: null }
}

/** 부서 목록 응답. 배열 순서가 화면의 순서다 */
export const listDepartments = (state: HrState) => state.departments.map((department) => toDepartmentResponse(state, department))

/** 직급, 직책 목록. 종류를 주지 않으면 모두 돌려준다 */
export function listPositions(state: HrState, kind: PositionKind | undefined): HrPosition[] {
  return state.positions.filter((position) => kind === undefined || position.kind === kind)
}

/** `kind` 쿼리를 읽는다. 없으면 undefined(전체), 알 수 없는 값이면 null */
export function readPositionKind(params: URLSearchParams): PositionKind | undefined | null {
  const value = params.get('kind')
  if (value === null || value === '') return undefined
  return POSITION_KINDS.find((kind) => kind === value) ?? null
}

/** 부서와 그 아래 모든 부서의 id. 순환이 있어도 멈춘다 */
export function collectDepartmentIds(departments: readonly HrDepartment[], rootId: string): Set<string> {
  const found = new Set([rootId])
  let added = true
  while (added) {
    added = false
    for (const department of departments) {
      if (department.parentId !== null && found.has(department.parentId) && !found.has(department.id)) {
        found.add(department.id)
        added = true
      }
    }
  }
  return found
}

/** 직원의 응답 한 줄. 부서 이름은 응답 때 부서 목록에서 찾아 담는다 */
export function toEmployeeResponse(state: HrState, employee: HrEmployee) {
  const department = state.departments.find((item) => item.id === employee.departmentId)
  return { ...employee, departmentName: department?.name ?? '' }
}

export interface EmployeesQuery {
  keyword: string
  status: 'active' | 'left' | 'all'
  departmentId: string
  includeChildren: boolean
  page: number
  size: number
}

export type EmployeesQueryResult = { ok: true; query: EmployeesQuery } | { ok: false; message: string }

const readPositiveInteger = (value: string | null, fallback: number): number | undefined => {
  if (value === null || value === '') return fallback
  return /^[1-9]\d{0,8}$/.test(value) ? Number(value) : undefined
}

/** 쿼리 파라미터를 읽는다. page, size가 정수가 아니거나 size가 상한을 넘거나 부서 id 형식이 다르면 거절한다 */
export function readEmployeesQuery(params: URLSearchParams): EmployeesQueryResult {
  const page = readPositiveInteger(params.get('page'), 1)
  const size = readPositiveInteger(params.get('size'), DEFAULT_PAGE_SIZE)
  const departmentId = params.get('departmentId') ?? ''
  const status = params.get('status')
  if (page === undefined || size === undefined || size > MAX_PAGE_SIZE) return { ok: false, message: 'page와 size를 확인해 주세요.' }
  if (departmentId !== '' && !isValidId(departmentId)) return { ok: false, message: '부서 id 형식이 올바르지 않습니다.' }
  if (status !== null && status !== '' && status !== 'active' && status !== 'left' && status !== 'all') {
    return { ok: false, message: '재직 상태 값이 올바르지 않습니다.' }
  }
  return {
    ok: true,
    query: {
      keyword: (params.get('q') ?? '').trim(),
      status: status === 'left' || status === 'all' ? status : 'active',
      departmentId,
      // 하위 부서까지 보는 것은 서버 규칙이다. 값이 true일 때만 켠다
      includeChildren: params.get('includeChildren') === 'true',
      page,
      size,
    },
  }
}

function matches(state: HrState, employee: HrEmployee, query: EmployeesQuery, departmentIds: ReadonlySet<string> | undefined): boolean {
  if (query.status !== 'all' && employee.status !== query.status) return false
  if (departmentIds !== undefined && !departmentIds.has(employee.departmentId)) return false
  // 검색어는 문자열 비교로만 쓴다(정규식으로 해석하지 않는다)
  const keyword = query.keyword.toLowerCase()
  if (keyword === '') return true
  const departmentName = state.departments.find((department) => department.id === employee.departmentId)?.name ?? ''
  return [employee.name, employee.employeeNo, employee.position, departmentName].some((value) => value.toLowerCase().includes(keyword))
}

/** 조건에 맞는 직원을 최근 등록순으로 한 쪽 돌려준다. 범위를 넘은 page는 빈 목록과 정확한 총 인원이다 */
export function listEmployees(state: HrState, query: EmployeesQuery) {
  const departmentIds =
    query.departmentId === ''
      ? undefined
      : query.includeChildren
        ? collectDepartmentIds(state.departments, query.departmentId)
        : new Set([query.departmentId])
  const found = state.employees
    .filter((employee) => matches(state, employee, query, departmentIds))
    .sort((a, b) => Number(b.id.slice(1)) - Number(a.id.slice(1)))
  const start = (query.page - 1) * query.size
  return { items: found.slice(start, start + query.size).map((employee) => toEmployeeResponse(state, employee)), totalCount: found.length }
}

/** 같은 날짜의 이력은 입사, 퇴사, 재입사 순서로 보인다 */
const HISTORY_ORDER: Record<HrHistoryEvent['type'], number> = { join: 0, leave: 1, rejoin: 2 }

/** 직원 한 명의 입사, 퇴사, 재입사 이력을 날짜 오름차순으로 돌려준다 */
export function listHistory(state: HrState, employeeId: string): HrHistoryEvent[] {
  return state.history
    .filter((event) => event.employeeId === employeeId)
    .sort((a, b) => (a.date === b.date ? HISTORY_ORDER[a.type] - HISTORY_ORDER[b.type] : a.date.localeCompare(b.date)))
}

type UnknownRecord = Record<string, unknown>
const isRecord = (value: unknown): value is UnknownRecord => typeof value === 'object' && value !== null
const isText = (value: unknown): value is string => typeof value === 'string'
const isNullableText = (value: unknown): value is string | null => value === null || typeof value === 'string'

function isDepartment(value: unknown): value is HrDepartment {
  return isRecord(value) && isText(value['id']) && isValidId(value['id']) && isNullableText(value['parentId']) && isText(value['name']) && typeof value['active'] === 'boolean'
}
function isPosition(value: unknown): value is HrPosition {
  return (
    isRecord(value) &&
    isText(value['id']) &&
    isValidId(value['id']) &&
    POSITION_KINDS.some((kind) => kind === value['kind']) &&
    isText(value['name']) &&
    typeof value['active'] === 'boolean'
  )
}
function isEmployee(value: unknown): value is HrEmployee {
  return (
    isRecord(value) &&
    isText(value['id']) &&
    isValidId(value['id']) &&
    /^e\d+$/.test(value['id']) &&
    isText(value['employeeNo']) &&
    (value['status'] === 'active' || value['status'] === 'left') &&
    isText(value['name']) &&
    isText(value['departmentId']) &&
    isText(value['position']) &&
    isText(value['positionId']) &&
    isText(value['joinedAt']) &&
    isValidDate(value['joinedAt']) &&
    isText(value['email']) &&
    isText(value['phone']) &&
    isNullableText(value['leftAt']) &&
    isNullableText(value['leaveReason']) &&
    isNullableText(value['photoUrl'])
  )
}
function isHistoryEvent(value: unknown): value is HrHistoryEvent {
  return (
    isRecord(value) &&
    isText(value['id']) &&
    isText(value['employeeId']) &&
    (value['type'] === 'join' || value['type'] === 'leave' || value['type'] === 'rejoin') &&
    isText(value['date']) &&
    isNullableText(value['reason'])
  )
}

export const isCardArea = (value: unknown): value is CardAreaId => CARD_AREA_IDS.some((area) => area === value)

function isCardRow(value: unknown): value is HrCardRow {
  return (
    isRecord(value) &&
    isText(value['id']) &&
    isValidId(value['id']) &&
    isText(value['employeeId']) &&
    isCardArea(value['area']) &&
    isRecord(value['values']) &&
    Object.values(value['values']).every(isText)
  )
}

/** 저장값을 읽는다. 형식이 맞지 않으면 undefined(예시 데이터로 되돌린다) */
export function parseHrState(raw: unknown): HrState | undefined {
  if (!isRecord(raw) || raw['version'] !== HR_STATE_VERSION) return undefined
  const { nextDepartment, nextPosition, nextEmployee, nextHistory, nextCard, departments, positions, employees, history, cards } = raw
  if (![nextDepartment, nextPosition, nextEmployee, nextHistory, nextCard].every((value) => Number.isSafeInteger(value))) return undefined
  if (!Array.isArray(departments) || !departments.every(isDepartment)) return undefined
  if (!Array.isArray(positions) || !positions.every(isPosition)) return undefined
  if (!Array.isArray(employees) || !employees.every(isEmployee)) return undefined
  if (!Array.isArray(history) || !history.every(isHistoryEvent)) return undefined
  if (!Array.isArray(cards) || !cards.every(isCardRow)) return undefined
  return {
    version: HR_STATE_VERSION,
    nextDepartment: nextDepartment as number,
    nextPosition: nextPosition as number,
    nextEmployee: nextEmployee as number,
    nextHistory: nextHistory as number,
    nextCard: nextCard as number,
    departments,
    positions,
    employees,
    history,
    cards,
  }
}
