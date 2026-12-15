import type { TreeModel } from '../types/tree-types'

export type InitialExpansion = 'all' | 'none' | readonly string[]

/** 처음 펼쳐 둘 노드. 자식이 있는 노드만 담는다 */
export function initialExpanded(model: TreeModel, initial: InitialExpansion): Set<string> {
  const hasChildren = (id: string) => (model.nodes.get(id)?.childIds.length ?? 0) > 0
  if (initial === 'none') return new Set()
  const ids = initial === 'all' ? [...model.nodes.keys()] : initial
  return new Set(ids.filter(hasChildren))
}

export function toggleExpanded(expanded: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(expanded)
  if (!next.delete(id)) next.add(id)
  return next
}
