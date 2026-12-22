import { describe, expect, test } from 'vitest'
import { EMPLOYEE_EXPORT_PAGE_SIZE, EXPORT_MAX_ROWS, EXPORT_PAGE_SIZE } from '../configs/limits'
import { MAX_PAGE_SIZE as HR_MAX_PAGE_SIZE } from '../db/mocks/hr-logic'
import { MAX_PAGE_SIZE as MASTER_MAX_PAGE_SIZE } from '../db/mocks/md-logic'
import type { QueryParams } from '../types/api-types'
import { collectPages } from './export-pages'

/** 전체가 `total`건인 서버. 받은 요청의 쪽 크기를 기록한다 */
function createServer(total: number, maxSize: number) {
  const sizes: number[] = []
  const fetchPage = async (query: QueryParams) => {
    const page = Number(query['page'] ?? 1)
    const size = Number(query['size'] ?? 20)
    sizes.push(size)
    // 서버의 쪽 크기 상한을 넘기면 거절한다(직원 목록은 100건)
    if (size > maxSize) throw new Error('page와 size를 확인해 주세요.')
    const all = Array.from({ length: total }, (_, index) => index)
    return { items: all.slice((page - 1) * size, page * size), totalCount: total }
  }
  return { fetchPage, sizes }
}

describe('내려받기 쪽 크기가 서버 상한을 넘지 않는다', () => {
  test('직원 내려받기 크기는 직원 서버의 상한 이하다', () => {
    expect(EMPLOYEE_EXPORT_PAGE_SIZE).toBeLessThanOrEqual(HR_MAX_PAGE_SIZE)
  })

  test('나머지 내려받기 크기는 마스터 데이터 서버의 상한 이하다', () => {
    expect(EXPORT_PAGE_SIZE).toBeLessThanOrEqual(MASTER_MAX_PAGE_SIZE)
  })
})

describe('collectPages', () => {
  test('쪽 크기를 따로 주면 그 크기로 나눠 받아 전부 모은다', async () => {
    const server = createServer(250, 100)
    const result = await collectPages(server.fetchPage, {}, EXPORT_MAX_ROWS, 100)
    expect(result.items).toHaveLength(250)
    expect(result.isTruncated).toBe(false)
    expect(server.sizes).toEqual([100, 100, 100])
  })

  test('쪽 크기를 주지 않으면 기본 크기로 받는다', async () => {
    const server = createServer(10, 500)
    await collectPages(server.fetchPage, {})
    expect(server.sizes).toEqual([EXPORT_PAGE_SIZE])
  })

  test('서버 상한보다 큰 크기를 요청하면 실패한다(이전의 직원 내려받기 오류)', async () => {
    const server = createServer(10, 100)
    await expect(collectPages(server.fetchPage, {}, EXPORT_MAX_ROWS, 500)).rejects.toThrow('size')
  })

  test('상한을 넘는 건수는 잘라 담고 잘렸다고 알린다', async () => {
    const server = createServer(300, 100)
    const result = await collectPages(server.fetchPage, {}, 150, 100)
    expect(result.items).toHaveLength(150)
    expect(result.totalCount).toBe(300)
    expect(result.isTruncated).toBe(true)
  })

  test('서버가 빈 쪽을 주면 거기서 멈춘다', async () => {
    const calls: number[] = []
    const result = await collectPages(async (query) => {
      calls.push(Number(query['page'] ?? 1))
      return { items: [], totalCount: 99 }
    }, {})
    expect(result.items).toEqual([])
    expect(calls).toEqual([1])
  })
})
