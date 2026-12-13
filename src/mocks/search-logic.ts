/** 통합검색 목 서버의 규칙 */

const MAX_RESULTS = 50

export interface SearchEntry {
  type: 'employee' | 'patient' | 'partner' | 'item' | 'asset' | 'document'
  id: string
  title: string
  /** 번호, 분류처럼 함께 보이고 검색되는 글 */
  detail: string
  /** 이 결과를 보려면 조회 권한이 있어야 하는 화면 */
  route: string
  /** 눌렀을 때 갈 주소 */
  link: string
}

export function searchRecords(entries: readonly SearchEntry[], keyword: string): SearchEntry[] {
  const needle = keyword.trim().toLowerCase()
  if (needle === '') return []
  return entries.filter((entry) => `${entry.title} ${entry.detail}`.toLowerCase().includes(needle)).slice(0, MAX_RESULTS)
}
