import type { QueryParams } from '../api/types'

/** 한 번에 받는 쪽 크기와 전체 상한. 대량 데이터는 서버가 파일을 만들어 주는 방식으로 바꾼다 */
export const EXPORT_PAGE_SIZE = 500
export const EXPORT_MAX_ROWS = 5000

export interface ExportResult<TItem> {
  items: TItem[]
  /** 조건에 맞는 전체 건수. 상한보다 크면 잘린 것이다 */
  totalCount: number
  isTruncated: boolean
}

/**
 * 현재 조건의 결과를 쪽 단위로 모아 상한까지 받는다. 한 쪽이라도 실패하면 던진다(일부만 담은 파일을 만들지 않는다).
 * 서버가 빈 쪽을 주면 거기서 멈춰 무한히 요청하지 않는다.
 */
export async function collectPages<TItem>(
  fetchPage: (query: QueryParams) => Promise<{ items: TItem[]; totalCount: number }>,
  query: QueryParams,
  maxRows: number = EXPORT_MAX_ROWS,
): Promise<ExportResult<TItem>> {
  const items: TItem[] = []
  let totalCount = 0
  for (let page = 1; items.length < maxRows; page += 1) {
    const result = await fetchPage({ ...query, page, size: EXPORT_PAGE_SIZE })
    totalCount = result.totalCount
    items.push(...result.items)
    if (result.items.length === 0 || items.length >= totalCount) break
  }
  const limited = items.slice(0, maxRows)
  return { items: limited, totalCount, isTruncated: totalCount > limited.length }
}
