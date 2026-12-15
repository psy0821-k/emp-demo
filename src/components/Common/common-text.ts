import type { CommonText, CommonTextKey } from './common-text-keys'

const MESSAGES: Record<CommonTextKey, string> = {
  loading: '불러오는 중',
  error: '값을 불러오지 못했습니다',
  retry: '다시 시도',
  noValue: '값 없음',
}

export const commonText: CommonText = (key) => MESSAGES[key]

/** 요약 카드 화면 문구 */
export function useCommonText(): CommonText {
  return commonText
}
