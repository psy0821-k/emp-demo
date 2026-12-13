import type { WidgetText, WidgetTextKey } from './widget-text-keys'

const MESSAGES: Record<WidgetTextKey, string> = {
  loading: '불러오는 중',
  error: '값을 불러오지 못했습니다',
  retry: '다시 시도',
  noValue: '값 없음',
  increase: '증가',
  decrease: '감소',
  unchanged: '변화 없음',
}

export const widgetText: WidgetText = (key) => MESSAGES[key]

/** 요약 카드 화면 문구 */
export function useWidgetText(): WidgetText {
  return widgetText
}

/** 숫자 표기에 쓰는 언어 */
export function useWidgetLocale(): string {
  return 'ko-KR'
}
