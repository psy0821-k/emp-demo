import { getLocale } from '../i18n/locale'
import { formatTime } from './format-region'

/** 시각 글자를 `Intl`로 보여 준다. 잘못된 값은 빈 글자 */
export function formatDateTime(value: string, locale: string = getLocale()): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return formatTime(value, locale, { dateStyle: 'medium', timeStyle: 'short' })
}
