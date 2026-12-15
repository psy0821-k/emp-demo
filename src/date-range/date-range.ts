import { isDateKey, toUtc } from '../utils/date-key'

/** 기간. 날짜는 시간대가 어긋나지 않도록 YYYY-MM-DD 문자열이고, 비어 있으면 빈 문자열이다 */
export interface DateRangeValue {
  from: string
  to: string
}

/** incomplete: 한쪽만 비어 있음, invalid: 없는 날짜, reversed: 시작이 끝보다 늦음, too-long: 최대 일수 초과 */
export type DateRangeError = 'incomplete' | 'invalid' | 'reversed' | 'too-long'

export interface DateRangeRules {
  /** 선택할 수 있는 최대 일수(시작일과 종료일 포함). 없거나 이상한 값이면 제한하지 않는다 */
  maxDays?: number | undefined
}

const DAY_MS = 24 * 60 * 60 * 1000

/** 시작일과 종료일을 모두 포함한 일수 */
export function countDays(from: string, to: string): number {
  return Math.round((toUtc(to).getTime() - toUtc(from).getTime()) / DAY_MS) + 1
}

/**
 * 기간의 오류. 둘 다 비어 있으면 기간이 없는 것이라 오류가 아니다.
 * 화면 검증은 편의이며 서버도 같은 기준으로 다시 검증해야 한다.
 */
export function validateDateRange({ from, to }: DateRangeValue, { maxDays }: DateRangeRules = {}): DateRangeError | undefined {
  if (from === '' && to === '') return undefined
  if (from === '' || to === '') return 'incomplete'
  if (!isDateKey(from) || !isDateKey(to)) return 'invalid'
  if (from > to) return 'reversed'
  const hasLimit = maxDays !== undefined && Number.isFinite(maxDays) && maxDays > 0
  return hasLimit && countDays(from, to) > maxDays ? 'too-long' : undefined
}
