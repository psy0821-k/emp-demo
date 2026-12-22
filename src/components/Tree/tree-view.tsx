import { translateLabel } from '../../i18n/translate-label'
import { useId, useMemo, useRef, useState } from 'react'
import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react'
import { buildTree, visibleRows } from '../../utils/tree-build'
import { initialExpanded, toggleExpanded } from '../../utils/tree-expansion'
import type { InitialExpansion } from '../../utils/tree-expansion'
import type { TreeItem, TreeRow } from '../../types/tree-types'
import { HIDDEN_STYLE } from '../../utils/hidden-style'

interface TreeViewProps {
  /** 서버가 주는 평평한 목록(id, parentId) */
  items: readonly TreeItem[]
  /** 화면 낭독기가 읽을 트리 이름 */
  label: string
  /** 처음 펼칠 노드. 기본 'none' */
  defaultExpanded?: InitialExpansion | undefined
  /** 줄을 누르거나 Enter, Space를 눌렀을 때 */
  onActivate?: ((item: TreeItem) => void) | undefined
  /** 이름 앞에 끼울 내용(체크 상자 등) */
  renderPrefix?: ((item: TreeItem) => ReactNode) | undefined
  /** 줄에 더할 속성(끌어서 옮기기 등). 역할, 초점, 들여쓰기는 트리가 정한다 */
  rowProps?: ((item: TreeItem) => HTMLAttributes<HTMLDivElement>) | undefined
  /** 줄에서 키를 눌렀을 때 먼저 받는다. preventDefault하면 트리의 기본 키 조작을 하지 않는다 */
  onRowKeyDown?: ((event: KeyboardEvent<HTMLElement>, item: TreeItem) => void) | undefined
  /** 트리 설명(화면 낭독기용) */
  description?: string | undefined
  /** 지금 고른 줄. 있으면 강조하고 화면 낭독기에 선택됨으로 알린다 */
  selectedId?: string | undefined
}

const INDENT_PX = 20

/**
 * 펼치고 접는 트리. 평평한 목록을 트리로 바꿔 보이고 방향키로 조작한다.
 * 순환, 고아 노드, 중복 id가 있어도 멈추지 않는다(순환에 속한 노드는 그리지 않는다).
 */
export function TreeView({
  items,
  label,
  defaultExpanded = 'none',
  onActivate,
  renderPrefix,
  rowProps,
  onRowKeyDown,
  description,
  selectedId,
}: TreeViewProps) {
  const model = useMemo(() => buildTree(items), [items])
  const [expandedIds, setExpandedIds] = useState(() => initialExpanded(model, defaultExpanded))
  const [focusedId, setFocusedId] = useState<string | undefined>(undefined)
  const rowRefs = useRef(new Map<string, HTMLDivElement | null>())
  const descriptionId = useId()
  const rows = useMemo(() => visibleRows(model, expandedIds), [model, expandedIds])
  const tabbableId = rows.some((row) => row.id === focusedId) ? focusedId : rows[0]?.id

  const focusRow = (row: TreeRow | undefined) => row !== undefined && rowRefs.current.get(row.id)?.focus()
  const toggle = (id: string) => setExpandedIds((current) => toggleExpanded(current, id))

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>, row: TreeRow, index: number) => {
    const node = model.nodes.get(row.id)
    if (event.target !== event.currentTarget || node === undefined) return
    onRowKeyDown?.(event, node.item)
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    switch (event.key) {
      case 'ArrowDown':
        focusRow(rows[index + 1])
        break
      case 'ArrowUp':
        focusRow(rows[index - 1])
        break
      case 'Home':
        focusRow(rows[0])
        break
      case 'End':
        focusRow(rows[rows.length - 1])
        break
      case 'ArrowRight':
        if (row.hasChildren && !row.isExpanded) toggle(row.id)
        else if (row.isExpanded) focusRow(rows[index + 1])
        break
      case 'ArrowLeft':
        if (row.isExpanded) toggle(row.id)
        else focusRow(rows.find((candidate) => candidate.id === node.parentId))
        break
      case 'Enter':
      case ' ':
        onActivate?.(node.item)
        break
      default:
        return
    }
    event.preventDefault()
  }

  return (
    <div role="tree" aria-label={label} aria-describedby={description === undefined ? undefined : descriptionId}>
      {description !== undefined && (
        <span id={descriptionId} style={HIDDEN_STYLE}>
          {description}
        </span>
      )}
      {rows.map((row, index) => {
        const item = model.nodes.get(row.id)?.item
        if (item === undefined) return null
        const extra = rowProps?.(item)
        return (
          <div
            {...extra}
            key={row.id}
            ref={(element) => {
              rowRefs.current.set(row.id, element)
            }}
            role="treeitem"
            className={onActivate === undefined ? undefined : 'emp-tree-row'}
            aria-selected={selectedId === undefined ? undefined : row.id === selectedId}
            aria-level={row.depth + 1}
            aria-setsize={row.setSize}
            aria-posinset={row.posInSet}
            aria-expanded={row.hasChildren ? row.isExpanded : undefined}
            aria-disabled={item.disabled === true ? true : undefined}
            tabIndex={row.id === tabbableId ? 0 : -1}
            onFocus={() => setFocusedId(row.id)}
            onClick={() => onActivate?.(item)}
            onKeyDown={(event) => handleKeyDown(event, row, index)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              paddingLeft: row.depth * INDENT_PX,
              opacity: item.disabled === true ? 0.5 : 1,
              ...extra?.style,
            }}
          >
            <span
              aria-hidden="true"
              onClick={(event) => {
                event.stopPropagation()
                if (row.hasChildren) toggle(row.id)
              }}
              style={{ display: 'inline-block', width: 16, textAlign: 'center', cursor: row.hasChildren ? 'pointer' : 'default' }}
            >
              {row.hasChildren ? (row.isExpanded ? '▾' : '▸') : ''}
            </span>
            {renderPrefix?.(item)}
            <span>{translateLabel(item.label)}</span>
          </div>
        )
      })}
    </div>
  )
}
