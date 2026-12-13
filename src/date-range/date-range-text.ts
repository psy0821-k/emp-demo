import type { DateRangeText, DateRangeTextKey } from './date-range-text-keys'

const MESSAGES: Record<DateRangeTextKey, string> = {
  rangeStart: '시작일',
  rangeEnd: '종료일',
  incomplete: '시작일과 종료일을 모두 입력해 주세요.',
  invalid: '올바른 날짜가 아닙니다.',
  reversed: '시작일이 종료일보다 늦습니다.',
  tooLong: '선택할 수 있는 기간(일)을 넘었습니다',
  today: '오늘',
  yesterday: '어제',
  last7: '최근 7일',
  last30: '최근 30일',
  thisMonth: '이번 달',
  lastMonth: '지난 달',
}

export const dateRangeText: DateRangeText = (key) => MESSAGES[key]

/** 기간 선택 화면 문구 */
export function useDateRangeText(): DateRangeText {
  return dateRangeText
}
