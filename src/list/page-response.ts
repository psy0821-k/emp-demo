export interface PageResponse<TItem> {
  items: TItem[]
  totalCount: number
}

/**
 * 목록 응답의 모양을 검증한다. 항목 하나하나는 검증하지 않는다.
 * 백엔드의 형식이 다르면 요청 함수(fetchPage)에서 { items, totalCount }로 바꿔 돌려준다.
 */
export function parsePageResponse<TItem>(body: unknown): PageResponse<TItem> {
  const { items, totalCount } = (body ?? {}) as Record<string, unknown>
  if (!Array.isArray(items) || !Number.isSafeInteger(totalCount) || (totalCount as number) < 0) {
    throw new Error('목록 응답은 { items, totalCount } 형식이어야 합니다.')
  }
  return { items: items as TItem[], totalCount: totalCount as number }
}
