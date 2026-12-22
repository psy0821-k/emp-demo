import type { HistoryValue } from '../types/history-types'
import { formatDateTime } from './format-date-time'

/** 이력 시각을 화면 언어와 지역 시간대에 맞춰 `Intl`로 보인다. 읽을 수 없으면 받은 글자 그대로다 */
export function formatHistoryTime(at: string): string {
  return formatDateTime(at) || at
}

/** 값을 글자로 바꾼다. 빈 값은 `empty`, 불리언은 `yes`, `no`다 */
export function formatPlainValue(value: HistoryValue, labels: { empty: string; yes: string; no: string }): string {
  if (value === null || value === undefined || value === '') return labels.empty
  if (typeof value === 'boolean') return value ? labels.yes : labels.no
  return String(value)
}
