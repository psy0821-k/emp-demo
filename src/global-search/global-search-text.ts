import type { GlobalSearchText, GlobalSearchTextKey } from './global-search-text-keys'

const MESSAGES: Record<GlobalSearchTextKey, string> = {
  pageTitle: "검색 결과",
  boxLabel: "통합검색",
  guide: "위의 검색창에 검색어를 입력하고 Enter를 눌러 주세요.",
  employee: "직원",
  patient: "환자",
  partner: "거래처",
  item: "품목",
  asset: "장비·자산",
  document: "문서",
  loading: "찾는 중입니다.",
  loadFailed: "검색하지 못했습니다.",
  empty: "결과가 없습니다.",
}

export const globalSearchText: GlobalSearchText = (key) => MESSAGES[key]

/** 통합검색 화면 문구 */
export function useGlobalSearchText(): GlobalSearchText {
  return globalSearchText
}
