import { addDays, todayKey } from '../../utils/date-key'

const pad = (value: number) => String(value).padStart(2, '0')

/** 분을 `시:분`으로 */
export function formatMinutes(minutes: number): string {
  return `${Math.floor(minutes / 60)}:${pad(minutes % 60)}`
}

/** 이번 주의 월요일 */
export function currentWeekStart(now: Date = new Date()): string {
  return addDays(todayKey(now), -((now.getDay() + 6) % 7))
}
