import type { QueryParams } from '../../types/api-types'
import type { TreeItem } from '../../types/tree-types'
import type { DepartmentSummary } from '../../hooks/useDepartmentList'
import { isSafeId } from '../../api/safe-id'

import { PAGE_KEY } from '../../configs/search-param-keys'
/** 주소에 선택한 부서를 담는 이름 */
export const DEPARTMENT_KEY = 'departmentId'

/** 주소의 선택한 부서. 허용한 id 형식이 아니면 없는 것으로 본다(요청에 쓰기 전에 확인) */
export function readDepartmentId(params: URLSearchParams): string | undefined {
  const value = params.get(DEPARTMENT_KEY)
  return value !== null && isSafeId(value) ? value : undefined
}

/** 목록 요청의 부서 조건. 하위 부서 직원도 함께 찾도록 서버에 알린다 */
export function departmentQuery(departmentId: string | undefined): QueryParams {
  return departmentId === undefined ? {} : { departmentId, includeChildren: true }
}

/** 선택한 부서를 바꾼 새 주소 조건. 없으면 지우고, 바뀌면 1페이지로 돌아간다 */
export function withDepartment(current: URLSearchParams, departmentId: string | undefined): URLSearchParams {
  const next = new URLSearchParams(current)
  if (departmentId === undefined) next.delete(DEPARTMENT_KEY)
  else next.set(DEPARTMENT_KEY, departmentId)
  next.delete(PAGE_KEY)
  return next
}

/** 트리에 보일 줄. 사용 중인 부서만 보이고 목록 순서를 따른다 */
export function toFilterItems(departments: readonly DepartmentSummary[]): TreeItem[] {
  return departments
    .filter((department) => department.active)
    .map((department) => ({ id: department.id, parentId: department.parentId, label: department.name }))
}
