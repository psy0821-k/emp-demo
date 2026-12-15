import type { TreeItem, TreeModel, TreeNodeData, TreeRow } from '../types/tree-types'

/**
 * 평평한 목록을 트리로 만든다. 중복 id는 먼저 나온 것만 쓰고, 부모를 찾을 수 없거나 자기 자신이 부모인 노드는
 * 최상위로 올린다. 서로를 부모로 하는 순환은 그리지 않고 unreachableIds로 알린다. 반복문으로 처리해 깊어도 안전하다.
 */
export function buildTree(items: readonly TreeItem[]): TreeModel {
  const all = new Map<string, TreeNodeData>()
  for (const item of items) {
    if (!all.has(item.id)) all.set(item.id, { item, parentId: null, childIds: [] })
  }
  const roots: string[] = []
  for (const [id, node] of all) {
    const parentId = node.item.parentId
    const parent = parentId !== null && parentId !== id ? all.get(parentId) : undefined
    if (parent === undefined) {
      roots.push(id)
    } else {
      node.parentId = parentId
      parent.childIds.push(id)
    }
  }

  const reachable = new Set<string>()
  const stack = [...roots]
  while (stack.length > 0) {
    const id = stack.pop()
    if (id === undefined || reachable.has(id)) continue
    reachable.add(id)
    stack.push(...(all.get(id)?.childIds ?? []))
  }
  const unreachableIds = [...all.keys()].filter((id) => !reachable.has(id))
  const nodes = new Map([...all].filter(([id]) => reachable.has(id)))
  return { roots, nodes, unreachableIds }
}

/** 부모의 자식 id 목록(부모가 null이면 최상위) */
export function siblingIds(model: TreeModel, parentId: string | null): readonly string[] {
  return parentId === null ? model.roots : (model.nodes.get(parentId)?.childIds ?? [])
}

/** 모든 하위 노드 id(자기 자신 제외) */
export function descendantIds(model: TreeModel, id: string): string[] {
  const result: string[] = []
  const stack = [...(model.nodes.get(id)?.childIds ?? [])]
  while (stack.length > 0) {
    const current = stack.pop()
    if (current === undefined) continue
    result.push(current)
    stack.push(...(model.nodes.get(current)?.childIds ?? []))
  }
  return result
}

/** 펼쳐진 노드의 자식만 이어 붙인 화면 줄 목록 */
export function visibleRows(model: TreeModel, expandedIds: ReadonlySet<string>): TreeRow[] {
  const rows: TreeRow[] = []
  const stack = model.roots.map((id, index) => ({ id, depth: 0, setSize: model.roots.length, posInSet: index + 1 })).reverse()
  while (stack.length > 0) {
    const entry = stack.pop()
    const node = entry === undefined ? undefined : model.nodes.get(entry.id)
    if (entry === undefined || node === undefined) continue
    const hasChildren = node.childIds.length > 0
    const isExpanded = hasChildren && expandedIds.has(entry.id)
    rows.push({ ...entry, hasChildren, isExpanded })
    if (isExpanded) {
      const children = node.childIds.map((id, index) => ({
        id,
        depth: entry.depth + 1,
        setSize: node.childIds.length,
        posInSet: index + 1,
      }))
      stack.push(...children.reverse())
    }
  }
  return rows
}
