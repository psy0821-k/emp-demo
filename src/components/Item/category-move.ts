import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { HTMLAttributes, KeyboardEvent } from 'react'
import { useTreeDrag } from '../../hooks/useTreeDrag'
import type { TreeItem, TreeMove } from '../../types/tree-types'
import { DEFAULT_CATEGORIES_PATH, itemPath } from '../../configs/item-config'
import { useItemConnection } from '../../contexts/ItemContext'
import { ITEMS_KEY } from '../../configs/query-keys'

export interface CategoryDrag {
  rowProps: ((item: TreeItem) => HTMLAttributes<HTMLDivElement>) | undefined
  onRowKeyDown: ((event: KeyboardEvent<HTMLElement>, item: TreeItem) => void) | undefined
  description: string | undefined
}

/**
 * 끌어서 옮기기와 Alt+방향키. 옮긴 결과는 서버에 저장하고 성공이든 실패든 서버의 최신 목록을 다시 받는다
 * (화면을 미리 바꾸지 않는다). 서버가 순환, 폐지 분류 아래로 이동을 최종으로 막는다.
 * `canEdit`이 아니면 옮기기를 켜지 않는다.
 */
export function useCategoryMove(items: readonly TreeItem[], canEdit: boolean, onFailed: () => void): CategoryDrag {
  const { client, categoriesPath = DEFAULT_CATEGORIES_PATH } = useItemConnection()
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: (move: TreeMove) =>
      client.put<unknown>(itemPath(categoriesPath, move.id, 'move'), { parentId: move.parentId, index: move.index }),
    onError: onFailed,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ITEMS_KEY }),
  })
  const drag = useTreeDrag({
    items,
    // 저장 중에 또 옮기면 순서가 꼬일 수 있어 한 번에 하나만 보낸다
    onMove: (move) => {
      if (!mutation.isPending) mutation.mutate(move)
    },
  })
  return canEdit ? drag : { rowProps: undefined, onRowKeyDown: undefined, description: undefined }
}
