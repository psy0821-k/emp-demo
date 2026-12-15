import { descendantIds, siblingIds } from './tree-build'
import type { TreeModel, TreeMove } from '../types/tree-types'

export type MoveError = 'unknown' | 'disabled' | 'cycle' | 'unchanged'
export type MoveResult = { ok: true; move: TreeMove } | { ok: false; reason: MoveError }
export type DropZone = 'before' | 'after' | 'inside'
export type KeyboardDirection = 'up' | 'down' | 'in' | 'out'

const fail = (reason: MoveError): MoveResult => ({ ok: false, reason })

/** 노드를 새 부모 아래로 옮길 수 있는지. 문제가 없으면 undefined. 서버도 순환과 권한을 다시 검사해야 한다 */
export function validateMove(model: TreeModel, id: string, newParentId: string | null): MoveError | undefined {
  const node = model.nodes.get(id)
  if (node === undefined) return 'unknown'
  const parent = newParentId === null ? undefined : model.nodes.get(newParentId)
  if (newParentId !== null && parent === undefined) return 'unknown'
  if (newParentId === id || (newParentId !== null && descendantIds(model, id).includes(newParentId))) return 'cycle'
  if (node.item.disabled === true || parent?.item.disabled === true) return 'disabled'
  return undefined
}

/** 옮기는 노드를 뺀 새 부모의 자식 중 index로 옮기는 결과를 만든다. 제자리면 unchanged */
function toMove(model: TreeModel, id: string, parentId: string | null, indexOf: (siblings: readonly string[]) => number): MoveResult {
  const error = validateMove(model, id, parentId)
  if (error !== undefined) return fail(error)
  const siblings = siblingIds(model, parentId).filter((sibling) => sibling !== id)
  const index = indexOf(siblings)
  const current = model.nodes.get(id)
  if (current?.parentId === parentId && siblingIds(model, parentId).indexOf(id) === index) return fail('unchanged')
  return { ok: true, move: { id, parentId, index } }
}

/** 노드를 다른 노드의 앞, 뒤, 안(마지막 자식)에 놓을 때의 결과 */
export function computeDrop(model: TreeModel, id: string, targetId: string, zone: DropZone): MoveResult {
  const target = model.nodes.get(targetId)
  if (!model.nodes.has(id) || target === undefined) return fail('unknown')
  if (targetId === id) return fail('cycle')
  if (zone === 'inside') return toMove(model, id, targetId, (siblings) => siblings.length)
  return toMove(model, id, target.parentId, (siblings) => siblings.indexOf(targetId) + (zone === 'after' ? 1 : 0))
}

/** 키보드로 옮길 때의 결과. 위, 아래는 같은 부모 안, in은 바로 위 형제의 자식, out은 부모의 바로 뒤 형제 */
export function keyboardMove(model: TreeModel, id: string, direction: KeyboardDirection): MoveResult {
  const node = model.nodes.get(id)
  if (node === undefined) return fail('unknown')
  if (node.item.disabled === true) return fail('disabled')
  const siblings = siblingIds(model, node.parentId)
  const position = siblings.indexOf(id)
  switch (direction) {
    case 'up':
      return position <= 0 ? fail('unchanged') : toMove(model, id, node.parentId, () => position - 1)
    case 'down':
      return position >= siblings.length - 1 ? fail('unchanged') : toMove(model, id, node.parentId, () => position + 1)
    case 'in': {
      const previous = siblings[position - 1]
      return previous === undefined ? fail('unchanged') : toMove(model, id, previous, (children) => children.length)
    }
    case 'out': {
      if (node.parentId === null) return fail('unchanged')
      const grandParentId = model.nodes.get(node.parentId)?.parentId ?? null
      const parentId = node.parentId
      return toMove(model, id, grandParentId, (children) => children.indexOf(parentId) + 1)
    }
  }
}
