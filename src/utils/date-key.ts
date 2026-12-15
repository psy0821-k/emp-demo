/** 날짜는 시간대가 어긋나지 않도록 YYYY-MM-DD, 달은 YYYY-MM 문자열로 다룬다. 계산은 UTC로 한다 */

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/
const MONTH_PATTERN = /^[1-9]\d{3}-(0[1-9]|1[0-2])$/

const pad = (value: number) => String(value).padStart(2, '0')

function fromUtc(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
}

export function toUtc(date: string): Date {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day))
}

export function isMonthKey(value: string): boolean {
  return MONTH_PATTERN.test(value)
}

export function isDateKey(value: string): boolean {
  const match = DATE_PATTERN.exec(value)
  return match !== null && isMonthKey(`${match[1]}-${match[2]}`) && fromUtc(toUtc(value)) === value
}

/** 사용자의 기기 기준 오늘 */
export function todayKey(now = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function toMonthKey(date: string): string {
  return date.slice(0, 7)
}

export function addDays(date: string, amount: number): string {
  const next = toUtc(date)
  next.setUTCDate(next.getUTCDate() + amount)
  return fromUtc(next)
}

export function shiftMonth(month: string, amount: number): string {
  const next = toUtc(`${month}-01`)
  next.setUTCMonth(next.getUTCMonth() + amount)
  return toMonthKey(fromUtc(next))
}

/** 그 달의 첫날과 마지막 날 */
export function monthRange(month: string): { from: string; to: string } {
  return { from: `${month}-01`, to: addDays(`${shiftMonth(month, 1)}-01`, -1) }
}

/** 사용자의 기기 기준 이번 달 */
export function currentMonthKey(now = new Date()): string {
  return toMonthKey(todayKey(now))
}
