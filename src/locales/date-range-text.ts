import type { DateRangeText, DateRangeTextKey } from './date-range-text-keys'

import ko from './ko/date-range.json'
import en from './en/date-range.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<DateRangeTextKey>(ko, en)

export const dateRangeText: DateRangeText = (key) => MESSAGES(key)

/** 기간 선택 화면 문구 */
export function useDateRangeText(): DateRangeText {
  return dateRangeText
}
