import { useMemo, useState } from 'react'
import type { CSSProperties, DragEvent, HTMLAttributes, KeyboardEvent } from 'react'
import { buildTree } from '../utils/tree-build'
import { computeDrop, keyboardMove } from '../utils/tree-move'
import type { DropZone, KeyboardDirection } from '../utils/tree-move'
import type { TreeItem, TreeMove } from '../types/tree-types'
import { useTreeText } from '../locales/tree-text'

interface UseTreeDragOptions {
  items: readonly TreeItem[]
  /** 옮긴 결과. 서버에 저장하고 성공하면 items를 다시 내려준다(화면을 미리 바꾸지 않는다) */
  onMove: (move: TreeMove) => void
}

interface DropTarget {
  id: string
  zone: DropZone
}

const KEY_DIRECTIONS: Partial<Record<string, KeyboardDirection>> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowRight: 'in',
  ArrowLeft: 'out',
}

const DROP_SHADOW: Record<DropZone, string> = {
  before: 'inset 0 2px 0 0 currentColor',
  after: 'inset 0 -2px 0 0 currentColor',
  inside: 'inset 0 0 0 2px currentColor',
}

/** 줄 위쪽 4분의 1은 앞, 아래쪽 4분의 1은 뒤, 가운데는 안 */
function zoneOf(event: DragEvent<HTMLElement>): DropZone {
  const rect = event.currentTarget.getBoundingClientRect()
  const ratio = rect.height === 0 ? 0.5 : (event.clientY - rect.top) / rect.height
  if (ratio < 0.25) return 'before'
  return ratio > 0.75 ? 'after' : 'inside'
}

/**
 * 끌어서 옮기기와 키보드 대체(Alt+방향키). TreeView의 rowProps, onRowKeyDown, description에 연결한다.
 * 끌기 중인 id는 이 훅의 상태에만 두고, 놓을 때 끌기 데이터(dataTransfer)는 믿지 않는다.
 */
export function useTreeDrag({ items, onMove }: UseTreeDragOptions) {
  const model = useMemo(() => buildTree(items), [items])
  const text = useTreeText()
  const [draggingId, setDraggingId] = useState<string | undefined>(undefined)
  const [drop, setDrop] = useState<DropTarget | undefined>(undefined)

  const clear = () => {
    setDraggingId(undefined)
    setDrop(undefined)
  }

  const rowProps = (item: TreeItem): HTMLAttributes<HTMLDivElement> => {
    const style: CSSProperties = {
      ...(draggingId === item.id && { opacity: 0.4 }),
      ...(drop?.id === item.id && { boxShadow: DROP_SHADOW[drop.zone] }),
    }
    return {
      draggable: item.disabled !== true,
      style,
      onDragStart: (event) => {
        if (item.disabled === true) return event.preventDefault()
        event.dataTransfer.effectAllowed = 'move'
        event.dataTransfer.setData('text/plain', item.id)
        setDraggingId(item.id)
      },
      onDragOver: (event) => {
        if (draggingId === undefined) return
        const zone = zoneOf(event)
        if (!computeDrop(model, draggingId, item.id, zone).ok) return setDrop(undefined)
        event.preventDefault()
        if (drop?.id !== item.id || drop.zone !== zone) setDrop({ id: item.id, zone })
      },
      onDrop: (event) => {
        event.preventDefault()
        const result = draggingId === undefined ? undefined : computeDrop(model, draggingId, item.id, zoneOf(event))
        clear()
        if (result?.ok === true) onMove(result.move)
      },
      onDragEnd: clear,
    }
  }

  const onRowKeyDown = (event: KeyboardEvent<HTMLElement>, item: TreeItem) => {
    const direction = event.altKey ? KEY_DIRECTIONS[event.key] : undefined
    if (direction === undefined) return
    event.preventDefault()
    const result = keyboardMove(model, item.id, direction)
    if (result.ok) onMove(result.move)
  }

  return { rowProps, onRowKeyDown, description: text('dragHint') }
}
