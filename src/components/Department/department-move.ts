import type { HTMLAttributes, KeyboardEvent } from 'react'
import type { TreeItem } from '../../types/tree-types'

export interface DepartmentDrag {
  rowProps: ((item: TreeItem) => HTMLAttributes<HTMLDivElement>) | undefined
  onRowKeyDown: ((event: KeyboardEvent<HTMLElement>, item: TreeItem) => void) | undefined
  description: string | undefined
}

const NO_DRAG: DepartmentDrag = { rowProps: undefined, onRowKeyDown: undefined, description: undefined }

/** 끌어서 옮기기를 고르지 않은 경우: 옮기기 없이 트리만 보인다 */
export const useDepartmentMove: (items: readonly TreeItem[], canEdit: boolean, onFailed: () => void) => DepartmentDrag = () => NO_DRAG
