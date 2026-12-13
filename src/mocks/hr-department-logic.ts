import { collectDepartmentIds, isValidId, toDepartmentResponse } from './hr-logic'
import { fail } from './hr-types'
import type { HrDepartment, HrPosition, HrResult, HrState, PositionKind } from './hr-types'

export const DEPARTMENT_NAME_MAX = 50
export const POSITION_NAME_MAX = 30

/** 이름을 검사한다. 비었거나 너무 길면 문구를 돌려준다 */
function nameError(name: string, label: string, max: number): string | undefined {
  if (name === '') return `${label}을 입력해 주세요.`
  if (name.length > max) return `${label}은 ${max}자 이하로 입력해 주세요.`
  return undefined
}

const asRecord = (body: unknown): Record<string, unknown> => (typeof body === 'object' && body !== null ? (body as Record<string, unknown>) : {})
const trimmed = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')

/** 부서와 그 아래 부서를 한 덩어리로 보고, 부서 목록을 트리 순서로 다시 펼친다 */
function flatten(departments: readonly HrDepartment[], childrenOf: ReadonlyMap<string | null, string[]>): HrDepartment[] {
  const byId = new Map(departments.map((department) => [department.id, department]))
  const result: HrDepartment[] = []
  const visit = (parentId: string | null) => {
    for (const id of childrenOf.get(parentId) ?? []) {
      const department = byId.get(id)
      if (department === undefined) continue
      result.push(department)
      visit(id)
    }
  }
  visit(null)
  return result
}

/** 현재 순서를 지킨 부모별 자식 id 목록 */
function childrenMap(departments: readonly HrDepartment[]): Map<string | null, string[]> {
  const map = new Map<string | null, string[]>()
  for (const { id, parentId } of departments) map.set(parentId, [...(map.get(parentId) ?? []), id])
  return map
}

/** 부서 등록. 선택한 상위 부서의 맨 뒤 자식이 된다. 상위 부서는 있고 사용 중이어야 한다 */
export function addDepartment(state: HrState, body: unknown): HrResult<ReturnType<typeof toDepartmentResponse>> {
  const input = asRecord(body)
  const name = trimmed(input['name'])
  const parentId = input['parentId'] === null || input['parentId'] === undefined ? null : input['parentId']
  const error = nameError(name, '부서 이름', DEPARTMENT_NAME_MAX)
  if (error !== undefined) return fail(400, '입력값을 확인해 주세요.', { name: error })
  if (parentId !== null && (typeof parentId !== 'string' || !isValidId(parentId))) return fail(400, '상위 부서를 확인해 주세요.')
  const parent = parentId === null ? undefined : state.departments.find((department) => department.id === parentId)
  if (parentId !== null && (parent === undefined || !parent.active)) return fail(400, '사용 중인 상위 부서를 선택해 주세요.')

  const department: HrDepartment = { id: `d${state.nextDepartment}`, parentId, name, active: true }
  const children = childrenMap(state.departments)
  children.set(parentId, [...(children.get(parentId) ?? []), department.id])
  const departments = flatten([...state.departments, department], children)
  const next = { ...state, nextDepartment: state.nextDepartment + 1, departments }
  return { ok: true, state: next, value: toDepartmentResponse(next, department) }
}

/** 부서 이름 수정 */
export function renameDepartment(state: HrState, id: string, body: unknown): HrResult<ReturnType<typeof toDepartmentResponse>> {
  const department = state.departments.find((item) => item.id === id)
  if (department === undefined) return fail(404, '부서를 찾을 수 없습니다.')
  const name = trimmed(asRecord(body)['name'])
  const error = nameError(name, '부서 이름', DEPARTMENT_NAME_MAX)
  if (error !== undefined) return fail(400, '입력값을 확인해 주세요.', { name: error })
  const renamed = { ...department, name }
  const next = { ...state, departments: state.departments.map((item) => (item.id === id ? renamed : item)) }
  return { ok: true, state: next, value: toDepartmentResponse(next, renamed) }
}

/**
 * 부서 이동. `parentId`가 새 상위 부서(null이면 최상위), `index`가 같은 상위 부서 아래에서의 위치(0부터)다.
 * 자기 자신이나 자기 아래로는 옮길 수 없다.
 */
export function moveDepartment(state: HrState, id: string, body: unknown): HrResult<null> {
  const department = state.departments.find((item) => item.id === id)
  if (department === undefined) return fail(404, '부서를 찾을 수 없습니다.')
  const input = asRecord(body)
  const parentId = input['parentId'] === undefined ? null : input['parentId']
  const index = input['index']
  if (parentId !== null && (typeof parentId !== 'string' || !isValidId(parentId))) return fail(400, '상위 부서를 확인해 주세요.')
  if (typeof index !== 'number' || !Number.isInteger(index) || index < 0) return fail(400, '이동할 위치를 확인해 주세요.')
  if (parentId !== null && !state.departments.some((item) => item.id === parentId)) return fail(400, '상위 부서를 찾을 수 없습니다.')
  if (parentId !== null && collectDepartmentIds(state.departments, id).has(parentId)) return fail(409, '자기 자신이나 하위 부서 아래로는 옮길 수 없습니다.')

  const moved = state.departments.map((item) => (item.id === id ? { ...item, parentId } : item))
  const children = childrenMap(moved.filter((item) => item.id !== id))
  const siblings = children.get(parentId) ?? []
  children.set(parentId, [...siblings.slice(0, index), id, ...siblings.slice(index)])
  // 옮긴 부서의 하위 부서는 자식 목록에 그대로 있어 원래 순서대로 따라온다
  return { ok: true, state: { ...state, departments: flatten(moved, children) }, value: null }
}

/** 부서 사용 여부 변경. 소속 재직자가 있는 부서는 폐지할 수 없다 */
export function setDepartmentActive(state: HrState, id: string, body: unknown): HrResult<ReturnType<typeof toDepartmentResponse>> {
  const department = state.departments.find((item) => item.id === id)
  if (department === undefined) return fail(404, '부서를 찾을 수 없습니다.')
  const active = asRecord(body)['active']
  if (typeof active !== 'boolean') return fail(400, '사용 여부를 확인해 주세요.')
  if (!active && state.employees.some((employee) => employee.departmentId === id && employee.status === 'active')) {
    return fail(409, '소속 직원이 있는 부서는 폐지할 수 없습니다.')
  }
  const changed = { ...department, active }
  const next = { ...state, departments: state.departments.map((item) => (item.id === id ? changed : item)) }
  return { ok: true, state: next, value: toDepartmentResponse(next, changed) }
}

/** 직급, 직책 등록. 같은 종류 안에서 이름이 겹치면 거절하고 맨 뒤에 놓는다 */
export function addPosition(state: HrState, body: unknown): HrResult<HrPosition> {
  const input = asRecord(body)
  const kind = input['kind'] === 'rank' || input['kind'] === 'duty' ? (input['kind'] as PositionKind) : undefined
  const name = trimmed(input['name'])
  if (kind === undefined) return fail(400, '종류를 확인해 주세요.')
  const error = nameError(name, '이름', POSITION_NAME_MAX)
  if (error !== undefined) return fail(400, '입력값을 확인해 주세요.', { name: error })
  if (state.positions.some((position) => position.kind === kind && position.name === name)) {
    return fail(400, '입력값을 확인해 주세요.', { name: '같은 이름이 이미 있습니다.' })
  }
  const position: HrPosition = { id: `p${state.nextPosition}`, kind, name, active: true }
  return { ok: true, state: { ...state, nextPosition: state.nextPosition + 1, positions: [...state.positions, position] }, value: position }
}

/** 직원이 쓰는 직급, 직책인지(재직자 기준) */
function isInUse(state: HrState, position: HrPosition): boolean {
  return state.employees.some((employee) => employee.status === 'active' && (employee.positionId === position.id || (position.kind === 'rank' && employee.position === position.name)))
}

/** 직급, 직책 수정. 이름, 사용 여부, 같은 종류 안의 위치(`order`, 0부터)를 바꾼다. 쓰고 있는 값은 폐지할 수 없다 */
export function updatePosition(state: HrState, id: string, body: unknown): HrResult<HrPosition> {
  const position = state.positions.find((item) => item.id === id)
  if (position === undefined) return fail(404, '직급·직책을 찾을 수 없습니다.')
  const input = asRecord(body)
  const name = trimmed(input['name'])
  const active = input['active']
  const order = input['order']
  const error = nameError(name, '이름', POSITION_NAME_MAX)
  if (error !== undefined) return fail(400, '입력값을 확인해 주세요.', { name: error })
  if (typeof active !== 'boolean') return fail(400, '사용 여부를 확인해 주세요.')
  if (order !== undefined && (typeof order !== 'number' || !Number.isInteger(order) || order < 0)) return fail(400, '위치를 확인해 주세요.')
  if (state.positions.some((item) => item.id !== id && item.kind === position.kind && item.name === name)) {
    return fail(400, '입력값을 확인해 주세요.', { name: '같은 이름이 이미 있습니다.' })
  }
  if (position.active && !active && isInUse(state, position)) return fail(409, '직원이 쓰고 있는 값은 폐지할 수 없습니다.')

  const changed: HrPosition = { ...position, name, active }
  let positions = state.positions.map((item) => (item.id === id ? changed : item))
  if (typeof order === 'number') {
    const sameKind = positions.filter((item) => item.kind === position.kind && item.id !== id)
    const reordered = [...sameKind.slice(0, order), changed, ...sameKind.slice(order)]
    const queue = [...reordered]
    // 같은 종류의 자리만 새 순서로 채우고 다른 종류는 제자리에 둔다
    positions = positions.map((item) => (item.kind === position.kind ? (queue.shift() ?? item) : item))
  }
  return { ok: true, state: { ...state, positions }, value: changed }
}
