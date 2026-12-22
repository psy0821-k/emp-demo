import { getLocale } from '../i18n/locale'
import type { ValueFormat } from '../types/chart-types'

const formatters = new Map<string, Intl.NumberFormat>()

/** 로캘별 숫자 서식. 만들어 두고 다시 쓴다 */
function formatterFor(locale: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = `${locale}|${options.style ?? 'decimal'}`
  const found = formatters.get(key)
  if (found !== undefined) return found
  const created = new Intl.NumberFormat(locale, options)
  formatters.set(key, created)
  return created
}

/** 값을 화면에 보일 글자로 바꾼다. 형식 함수를 주지 않으면 기본 숫자 형식(소수 둘째 자리까지)을 쓴다 */
export function formatChartValue(value: number, format?: ValueFormat | undefined): string {
  return format ? format(value) : formatterFor(getLocale(), { maximumFractionDigits: 2 }).format(value)
}

/** 비율을 백분율 글자로 바꾼다(예: 0.256 → 25.6%) */
export function formatRatio(ratio: number): string {
  return formatterFor(getLocale(), { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(ratio)
}
