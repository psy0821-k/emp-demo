import type { TreeItem } from '../../types/tree-types'
import type { Department } from '../../types/department-types'

/** 서버의 부서 목록을 트리 부품이 읽는 줄로 바꾼다. 폐지한 부서는 끌기와 받기를 막고 이름 뒤에 표시를 붙인다 */
export function toTreeItems(departments: readonly Department[], inactiveMark: string): TreeItem[] {
  return departments.map((department) => ({
    id: department.id,
    parentId: department.parentId,
    label: department.active ? department.name : `${department.name} (${inactiveMark})`,
    disabled: !department.active,
  }))
}
