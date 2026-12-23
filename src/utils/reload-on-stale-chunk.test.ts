import { describe, expect, test } from 'vitest'
import { shouldReload } from './reload-on-stale-chunk'

describe('화면 파일을 못 받았을 때', () => {
  test('처음이거나 한참 지났으면 새로고침한다', () => {
    expect(shouldReload(null, 100_000)).toBe(true)
    expect(shouldReload('50000', 100_000)).toBe(true)
  })

  test('방금 새로고침했으면 반복하지 않는다', () => {
    expect(shouldReload('95000', 100_000)).toBe(false)
  })
})
