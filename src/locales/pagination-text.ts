import type { PaginationText, PaginationTextKey } from './pagination-text-keys'

const MESSAGES: Record<PaginationTextKey, string> = {
  navigation: '페이지 이동',
  previous: '이전',
  next: '다음',
  pageSize: '페이지당 개수',
  total: '전체 {formatted}건',
}

export const paginationText: PaginationText = (key, values) => MESSAGES[key].replace('{formatted}', String(values?.count.toLocaleString()))

/** 페이지네이션 화면 문구 */
export function usePaginationText(): PaginationText {
  return paginationText
}
