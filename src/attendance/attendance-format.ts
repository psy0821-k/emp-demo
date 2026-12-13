const DAY_MS = 86_400_000

const pad = (value: number) => String(value).padStart(2, '0')

/** 분을 `시:분`으로 */
export function formatMinutes(minutes: number): string {
  return `${Math.floor(minutes / 60)}:${pad(minutes % 60)}`
}

/** 이번 달(`YYYY-MM`, 로컬 날짜 기준) */
export function currentMonth(now: Date = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}`
}

/** `YYYY-MM-DD`에 날을 더한다 */
export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10)
}

/** 이번 주의 월요일 */
export function currentWeekStart(now: Date = new Date()): string {
  const today = `${currentMonth(now)}-${pad(now.getDate())}`
  return addDays(today, -((now.getDay() + 6) % 7))
}
