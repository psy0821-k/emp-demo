import { getLocale } from '../i18n/locale'

const UNITS: ReadonlyArray<{ unit: Intl.RelativeTimeFormatUnit; seconds: number }> = [
  { unit: 'year', seconds: 31_536_000 },
  { unit: 'month', seconds: 2_592_000 },
  { unit: 'day', seconds: 86_400 },
  { unit: 'hour', seconds: 3_600 },
  { unit: 'minute', seconds: 60 },
]

/** 지금과의 차이를 `Intl.RelativeTimeFormat`으로 보인다(예: 3일 전, 3 days ago). 읽을 수 없으면 빈 글자 */
export function formatRelativeTime(value: string, now: Date = new Date(), locale: string = getLocale()): string {
  const target = new Date(value)
  if (Number.isNaN(target.getTime())) return ''
  const diffSeconds = Math.round((target.getTime() - now.getTime()) / 1000)
  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  const found = UNITS.find(({ seconds }) => Math.abs(diffSeconds) >= seconds)
  return found === undefined
    ? formatter.format(diffSeconds, 'second')
    : formatter.format(Math.trunc(diffSeconds / found.seconds), found.unit)
}
