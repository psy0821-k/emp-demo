import { describe, expect, test } from 'vitest'
import { buildTree } from './tree-build'
import { computeDrop, validateMove } from './tree-move'

const model = buildTree([
  { id: 'root', parentId: null, label: '본부' },
  { id: 'a', parentId: 'root', label: 'A팀' },
  { id: 'b', parentId: 'root', label: 'B팀' },
  { id: 'a1', parentId: 'a', label: 'A파트' },
])

describe('트리 이동', () => {
  test('자기 자신이나 하위로는 옮길 수 없다', () => {
    expect(validateMove(model, 'a', 'a')).toBe('cycle')
    expect(validateMove(model, 'a', 'a1')).toBe('cycle')
  })

  test('다른 부모 안에 놓으면 마지막 자식이 된다', () => {
    expect(computeDrop(model, 'b', 'a', 'inside')).toEqual({ ok: true, move: { id: 'b', parentId: 'a', index: 1 } })
  })

  test('제자리에 놓으면 바뀐 것이 없다', () => {
    expect(computeDrop(model, 'a', 'b', 'before')).toEqual({ ok: false, reason: 'unchanged' })
  })
})
