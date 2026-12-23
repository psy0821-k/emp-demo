import { describe, expect, test } from 'vitest'
import { nextSort, readSort } from './sort-params'

const read = (query: string) => readSort(new URLSearchParams(query), ['name'])

describe('주소의 정렬 값', () => {
  test('방향이 없으면 오름차순이다', () => {
    expect(read('sort=name')).toEqual({ sort: 'name', dir: 'asc' })
  })

  test('허용하지 않은 열과 방향은 무시한다', () => {
    expect(read('sort=password')).toBeUndefined()
    expect(read('sort=name&dir=drop')).toBeUndefined()
  })

  test('오름차순, 내림차순, 해제 순서로 돈다', () => {
    const asc = nextSort(undefined, 'name')
    const desc = nextSort(asc, 'name')
    expect([asc?.dir, desc?.dir, nextSort(desc, 'name')]).toEqual(['asc', 'desc', undefined])
  })
})
