import type { DepartmentSummary } from '../../hooks/useDepartmentList'
import type { TreeItem } from '../../types/tree-types'

/** 트리에 보일 줄. 사용 중인 부서만 보이고 목록 순서를 따른다 */
export function toFilterItems(departments: readonly DepartmentSummary[]): TreeItem[] {
  return departments
    .filter((department) => department.active)
    .map((department) => ({ id: department.id, parentId: department.parentId, label: department.name }))
}
