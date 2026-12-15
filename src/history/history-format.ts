import type { HistoryValue } from '../types/history-types'

/** 이력 시각을 이 기기의 시간대 `YYYY-MM-DD HH:mm`로 보인다. 읽을 수 없으면 받은 글자 그대로다 */
export function formatHistoryTime(at: string): string {
  const date = new Date(at)
  if (Number.isNaN(date.getTime())) return at
  const two = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())} ${two(date.getHours())}:${two(date.getMinutes())}`
}

/** 값을 글자로 바꾼다. 빈 값은 `empty`, 불리언은 `yes`, `no`다 */
export function formatPlainValue(value: HistoryValue, labels: { empty: string; yes: string; no: string }): string {
  if (value === null || value === undefined || value === '') return labels.empty
  if (typeof value === 'boolean') return value ? labels.yes : labels.no
  return String(value)
}
