import type { SearchText, SearchTextKey } from './search-text-keys'

const MESSAGES: Record<SearchTextKey, string> = {
  keyword: '검색어',
  submit: '검색',
  match: '일치 조건',
  contains: '포함',
  exact: '정확히 일치',
}

export const searchText: SearchText = (key) => MESSAGES[key]

/** 검색 화면 문구 */
export function useSearchText(): SearchText {
  return searchText
}
