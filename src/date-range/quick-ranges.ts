import { addDays, monthRange, shiftMonth, toMonthKey } from '../utils/date-key'
import type { DateRangeValue } from './date-range'

export type QuickRangeId = 'today' | 'yesterday' | 'last7' | 'last30' | 'thisMonth' | 'lastMonth'

export interface QuickRangePreset {
  id: string
  /** 버튼에 보일 이름. 기본 항목은 비워 두면 화면 문구를 쓴다 */
  label?: string | undefined
  /** 기준일(YYYY-MM-DD)로 기간을 계산한다 */
  resolve: (today: string) => DateRangeValue
}

/** 기준일로 빠른 선택 기간을 계산한다. 최근 7일과 30일은 기준일을 포함한다 */
export function resolveQuickRange(id: QuickRangeId, today: string): DateRangeValue {
  switch (id) {
    case 'today':
      return { from: today, to: today }
    case 'yesterday': {
      const yesterday = addDays(today, -1)
      return { from: yesterday, to: yesterday }
    }
    case 'last7':
      return { from: addDays(today, -6), to: today }
    case 'last30':
      return { from: addDays(today, -29), to: today }
    case 'thisMonth':
      return monthRange(toMonthKey(today))
    case 'lastMonth':
      return monthRange(shiftMonth(toMonthKey(today), -1))
  }
}

const DEFAULT_IDS: QuickRangeId[] = ['today', 'yesterday', 'last7', 'last30', 'thisMonth', 'lastMonth']

export const DEFAULT_QUICK_RANGES: readonly QuickRangePreset[] = DEFAULT_IDS.map((id) => ({
  id,
  resolve: (today: string) => resolveQuickRange(id, today),
}))

export function isQuickRangeId(id: string): id is QuickRangeId {
  return (DEFAULT_IDS as string[]).includes(id)
}
