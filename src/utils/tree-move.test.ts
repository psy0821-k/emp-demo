import { describe, expect, test } from 'vitest'
import { buildTree } from './tree-build'
import { computeDrop, keyboardMove, validateMove } from './tree-move'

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

  test('비활성 노드는 옮기거나 그 아래에 놓을 수 없다', () => {
    const locked = buildTree([
      { id: 'root', parentId: null, label: '본부' },
      { id: 'a', parentId: 'root', label: 'A팀', disabled: true },
      { id: 'b', parentId: 'root', label: 'B팀' },
    ])
    expect(validateMove(locked, 'a', 'b')).toBe('disabled')
    expect(validateMove(locked, 'b', 'a')).toBe('disabled')
  })

  test('키보드 위 이동은 앞 형제의 자리로 간다', () => {
    expect(keyboardMove(model, 'b', 'up')).toEqual({ ok: true, move: { id: 'b', parentId: 'root', index: 0 } })
  })

  test('제자리에 놓으면 바뀐 것이 없다', () => {
    expect(computeDrop(model, 'a', 'b', 'before')).toEqual({ ok: false, reason: 'unchanged' })
  })
})
