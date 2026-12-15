import type { TreeItem } from '../../types/tree-types'
import type { Category } from '../../types/category-types'

/** 서버의 분류 목록을 트리 부품이 읽는 줄로 바꾼다. 폐지한 분류는 끌기와 받기를 막고 이름 뒤에 표시를 붙인다 */
export function toCategoryTreeItems(categories: readonly Category[], inactiveMark: string): TreeItem[] {
  return categories.map((category) => ({
    id: category.id,
    parentId: category.parentId,
    label: category.active ? category.name : `${category.name} (${inactiveMark})`,
    disabled: !category.active,
  }))
}
