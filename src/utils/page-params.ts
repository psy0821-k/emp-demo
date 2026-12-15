import type { PageSizeConfig } from '../configs/page-size-config'
import { PAGE_KEY, SIZE_KEY } from '../configs/search-param-keys'

/** 번호 목록에서 줄인 자리. 앞뒤를 구분해 key로 쓴다 */
export type PageItem = number | 'gap-start' | 'gap-end'

export interface PageChanges {
  page?: number | undefined
  size?: number | undefined
}

/** 주소의 page. 1 이상의 정수가 아니면 1이다 */
export function readPage(params: URLSearchParams): number {
  const text = params.get(PAGE_KEY) ?? ''
  const page = Number(text)
  return /^[1-9]\d*$/.test(text) && Number.isSafeInteger(page) ? page : 1
}

function assertPageSizeConfig({ options, defaultSize }: PageSizeConfig): void {
  const isCount = (size: number) => Number.isSafeInteger(size) && size > 0
  if (!options.every(isCount) || !options.includes(defaultSize)) {
    throw new Error('페이지당 개수는 양의 정수이며 기본값은 선택지 안에 있어야 합니다.')
  }
}

/** 주소의 size. 선택지에 없는 값은 기본값을 쓴다 */
export function readSize(params: URLSearchParams, config: PageSizeConfig): number {
  assertPageSizeConfig(config)
  const size = Number(params.get(SIZE_KEY))
  return config.options.includes(size) ? size : config.defaultSize
}

function setOrDelete(params: URLSearchParams, key: string, value: number, defaultValue: number): void {
  if (value === defaultValue) params.delete(key)
  else params.set(key, String(value))
}

/**
 * page, size를 바꾼 새 쿼리를 만든다. 기본값은 주소에서 지우고, 개수를 바꾸면 1페이지로 돌아간다.
 * 바뀐 것이 없으면 undefined를 돌려주어 이동하지 않게 한다.
 */
export function changePageParams(
  current: URLSearchParams,
  { page, size }: PageChanges,
  config: PageSizeConfig,
): URLSearchParams | undefined {
  const next = new URLSearchParams(current)
  if (size !== undefined && size !== readSize(current, config)) {
    setOrDelete(next, SIZE_KEY, size, config.defaultSize)
    next.delete(PAGE_KEY)
  }
  if (page !== undefined) setOrDelete(next, PAGE_KEY, page, 1)
  return next.toString() === current.toString() ? undefined : next
}

/** 항목이 없어도 1페이지는 있다 */
export function getTotalPages(totalCount: number, size: number): number {
  return Math.max(1, Math.ceil(totalCount / size))
}

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, index) => from + index)
}

const MAX_ITEMS = 7
const EDGE_ITEMS = 5

/** 보여 줄 번호 목록. 7개를 넘으면 처음, 끝, 현재 주변만 남긴다 */
export function getPageItems(page: number, totalPages: number): PageItem[] {
  if (totalPages <= MAX_ITEMS) return range(1, totalPages)
  if (page < EDGE_ITEMS) return [...range(1, EDGE_ITEMS), 'gap-end', totalPages]
  if (page > totalPages - EDGE_ITEMS + 1) {
    return [1, 'gap-start', ...range(totalPages - EDGE_ITEMS + 1, totalPages)]
  }
  return [1, 'gap-start', page - 1, page, page + 1, 'gap-end', totalPages]
}

/**
 * 주소의 page가 마지막 페이지를 넘었으면 옮겨 갈 페이지를 돌려준다.
 * 이전 페이지의 데이터나 다시 받는 중인 캐시로는 판단하지 않는다(isFresh가 거짓).
 */
export function lastPageToMove({
  page,
  totalPages,
  isFresh,
}: {
  page: number
  totalPages: number | undefined
  isFresh: boolean
}): number | undefined {
  if (!isFresh || totalPages === undefined || page <= totalPages) return undefined
  return totalPages
}
