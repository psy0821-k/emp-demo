import { isValidDate, isValidId, toEmployeeResponse } from './hr-logic'
import { fail } from './hr-types'
import type { HrEmployee, HrResult, HrState } from './hr-types'

export const EMPLOYEE_NAME_MAX = 30
export const POSITION_MAX = 30
export const EMAIL_MAX = 100
export const PHONE_MAX = 20
export const REASON_MAX = 200

type EmployeeResponse = ReturnType<typeof toEmployeeResponse>

interface EmployeeInput {
  name: string
  departmentId: string
  position: string
  positionId: string
  joinedAt: string
  email: string
  phone: string
}

const asRecord = (body: unknown): Record<string, unknown> => (typeof body === 'object' && body !== null ? (body as Record<string, unknown>) : {})
const trimmed = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')

/**
 * 등록, 수정 본문을 검증한다. 서버가 같은 규칙을 다시 확인한다는 것을 보여 주는 예시다.
 * 사번, 재직 상태, 퇴사 정보는 서버가 정하므로 본문에 있어도 무시한다.
 */
export function parseEmployeeInput(state: HrState, body: unknown): { ok: true; value: EmployeeInput } | { ok: false; fieldErrors: Record<string, string> } {
  const input = asRecord(body)
  const fieldErrors: Record<string, string> = {}
  const name = trimmed(input['name'])
  const departmentId = trimmed(input['departmentId'])
  const email = trimmed(input['email'])
  const phone = trimmed(input['phone'])
  const joinedAt = trimmed(input['joinedAt'])
  let position = trimmed(input['position'])
  let positionId = ''

  if (name === '') fieldErrors['name'] = '이름을 입력해 주세요.'
  else if (name.length > EMPLOYEE_NAME_MAX) fieldErrors['name'] = `이름은 ${EMPLOYEE_NAME_MAX}자 이하로 입력해 주세요.`

  const department = isValidId(departmentId) ? state.departments.find((item) => item.id === departmentId) : undefined
  if (departmentId === '') fieldErrors['departmentId'] = '소속 부서를 선택해 주세요.'
  else if (department === undefined || !department.active) fieldErrors['departmentId'] = '사용 중인 부서를 선택해 주세요.'

  // 직급은 목록에서 고른 id가 있으면 그 이름을 쓰고, 없으면 직접 입력한 글을 그대로 쓴다
  const chosen = trimmed(input['positionId'])
  if (chosen !== '') {
    const rank = state.positions.find((item) => item.id === chosen && item.kind === 'rank' && item.active)
    if (rank === undefined) fieldErrors['positionId'] = '사용 중인 직급을 선택해 주세요.'
    else {
      position = rank.name
      positionId = rank.id
    }
  } else if (position.length > POSITION_MAX) fieldErrors['position'] = `직급은 ${POSITION_MAX}자 이하로 입력해 주세요.`

  if (joinedAt === '') fieldErrors['joinedAt'] = '입사일을 입력해 주세요.'
  else if (!isValidDate(joinedAt)) fieldErrors['joinedAt'] = '입사일 형식이 올바르지 않습니다.'

  if (email.length > EMAIL_MAX) fieldErrors['email'] = `이메일은 ${EMAIL_MAX}자 이하로 입력해 주세요.`
  else if (email !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fieldErrors['email'] = '이메일 형식이 올바르지 않습니다.'
  if (phone.length > PHONE_MAX) fieldErrors['phone'] = `전화번호는 ${PHONE_MAX}자 이하로 입력해 주세요.`
  else if (!/^[0-9+\-() ]*$/.test(phone)) fieldErrors['phone'] = '전화번호 형식이 올바르지 않습니다.'

  if (Object.keys(fieldErrors).length > 0) return { ok: false, fieldErrors }
  return { ok: true, value: { name, departmentId, position, positionId, joinedAt, email, phone } }
}

const pad = (value: number): string => String(value).padStart(4, '0')

/** 직원 등록. 사번은 서버가 `입사연도-순번`으로 정하고 입사 이력을 함께 남긴다 */
export function addEmployee(state: HrState, body: unknown): HrResult<EmployeeResponse> {
  const parsed = parseEmployeeInput(state, body)
  if (!parsed.ok) return fail(400, '입력값을 확인해 주세요.', parsed.fieldErrors)
  const employee: HrEmployee = {
    ...parsed.value,
    id: `e${state.nextEmployee}`,
    employeeNo: `${parsed.value.joinedAt.slice(0, 4)}-${pad(state.nextEmployee)}`,
    status: 'active',
    leftAt: null,
    leaveReason: null,
    photoUrl: null,
  }
  const next: HrState = {
    ...state,
    nextEmployee: state.nextEmployee + 1,
    nextHistory: state.nextHistory + 1,
    employees: [...state.employees, employee],
    history: [...state.history, { id: `h${state.nextHistory}`, employeeId: employee.id, type: 'join', date: employee.joinedAt, reason: null }],
  }
  return { ok: true, state: next, value: toEmployeeResponse(next, employee) }
}

/** 직원 수정. 퇴사한 직원은 고칠 수 없고, 입사일을 고치면 입사 이력도 맞춘다 */
export function updateEmployee(state: HrState, id: string, body: unknown): HrResult<EmployeeResponse> {
  const employee = state.employees.find((item) => item.id === id)
  if (employee === undefined) return fail(404, '직원을 찾을 수 없습니다.')
  if (employee.status === 'left') return fail(409, '퇴사한 직원은 수정할 수 없습니다.')
  const parsed = parseEmployeeInput(state, body)
  if (!parsed.ok) return fail(400, '입력값을 확인해 주세요.', parsed.fieldErrors)
  const changed: HrEmployee = { ...employee, ...parsed.value }
  const next: HrState = {
    ...state,
    employees: state.employees.map((item) => (item.id === id ? changed : item)),
    history: state.history.map((event) => (event.employeeId === id && event.type === 'join' ? { ...event, date: changed.joinedAt } : event)),
  }
  return { ok: true, state: next, value: toEmployeeResponse(next, changed) }
}

/** 퇴사 처리. 퇴사일은 입사일보다 이를 수 없고 이미 퇴사한 직원은 거절한다. 퇴사 이력을 남긴다 */
export function leaveEmployee(state: HrState, id: string, body: unknown): HrResult<EmployeeResponse> {
  const employee = state.employees.find((item) => item.id === id)
  if (employee === undefined) return fail(404, '직원을 찾을 수 없습니다.')
  if (employee.status === 'left') return fail(409, '이미 퇴사 처리된 직원입니다.')
  const input = asRecord(body)
  const leftAt = trimmed(input['leftAt'])
  const reason = trimmed(input['reason'])
  const fieldErrors: Record<string, string> = {}
  if (leftAt === '') fieldErrors['leftAt'] = '퇴사일을 입력해 주세요.'
  else if (!isValidDate(leftAt)) fieldErrors['leftAt'] = '퇴사일 형식이 올바르지 않습니다.'
  else if (leftAt < employee.joinedAt) fieldErrors['leftAt'] = '퇴사일은 입사일보다 이를 수 없습니다.'
  if (reason.length > REASON_MAX) fieldErrors['reason'] = `사유는 ${REASON_MAX}자 이하로 입력해 주세요.`
  if (Object.keys(fieldErrors).length > 0) return fail(400, '입력값을 확인해 주세요.', fieldErrors)

  const changed: HrEmployee = { ...employee, status: 'left', leftAt, leaveReason: reason === '' ? null : reason }
  const next: HrState = {
    ...state,
    nextHistory: state.nextHistory + 1,
    employees: state.employees.map((item) => (item.id === id ? changed : item)),
    history: [...state.history, { id: `h${state.nextHistory}`, employeeId: id, type: 'leave', date: leftAt, reason: changed.leaveReason }],
  }
  return { ok: true, state: next, value: toEmployeeResponse(next, changed) }
}

/**
 * 재입사 처리. 퇴사한 직원만 가능하고 재입사일은 퇴사일 이후여야 하며 소속 부서는 사용 중인 부서여야 한다.
 * 같은 직원 기록과 사번을 유지하고 재직 상태로 돌리며 퇴사 정보를 비운다. 이전 입사, 퇴사 이력은 지우지 않고 재입사 이력을 더한다.
 */
export function rejoinEmployee(state: HrState, id: string, body: unknown): HrResult<EmployeeResponse> {
  const employee = state.employees.find((item) => item.id === id)
  if (employee === undefined) return fail(404, '직원을 찾을 수 없습니다.')
  if (employee.status !== 'left') return fail(409, '퇴사한 직원만 재입사 처리할 수 있습니다.')
  const input = asRecord(body)
  const rejoinedAt = trimmed(input['rejoinedAt'])
  const departmentId = trimmed(input['departmentId'])
  const fieldErrors: Record<string, string> = {}
  if (rejoinedAt === '') fieldErrors['rejoinedAt'] = '재입사일을 입력해 주세요.'
  else if (!isValidDate(rejoinedAt)) fieldErrors['rejoinedAt'] = '재입사일 형식이 올바르지 않습니다.'
  else if (employee.leftAt !== null && rejoinedAt < employee.leftAt) fieldErrors['rejoinedAt'] = '재입사일은 퇴사일 이후여야 합니다.'
  const department = isValidId(departmentId) ? state.departments.find((item) => item.id === departmentId) : undefined
  if (department === undefined || !department.active) fieldErrors['departmentId'] = '사용 중인 부서를 선택해 주세요.'
  if (Object.keys(fieldErrors).length > 0) return fail(400, '입력값을 확인해 주세요.', fieldErrors)

  const changed: HrEmployee = { ...employee, status: 'active', departmentId, leftAt: null, leaveReason: null }
  const next: HrState = {
    ...state,
    nextHistory: state.nextHistory + 1,
    employees: state.employees.map((item) => (item.id === id ? changed : item)),
    history: [...state.history, { id: `h${state.nextHistory}`, employeeId: id, type: 'rejoin', date: rejoinedAt, reason: null }],
  }
  return { ok: true, state: next, value: toEmployeeResponse(next, changed) }
}
