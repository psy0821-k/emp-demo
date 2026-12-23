import { describe, expect, test } from 'vitest'
import { segment } from './safe-id'

describe('경로의 id 조각', () => {
  test('허용한 형식은 그대로 쓴다', () => {
    expect(segment('ap-1_A')).toBe('ap-1_A')
    expect(segment('a'.repeat(64))).toHaveLength(64)
  })

  test.each(['../', 'a/b', '', 'a'.repeat(65), '한글'])('%j는 오류다', (id) => {
    expect(() => segment(id)).toThrow()
  })
})
