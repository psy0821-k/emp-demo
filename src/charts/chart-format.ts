import type { ValueFormat } from '../types/chart-types'

const defaultFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 })

/** 값을 화면에 보일 글자로 바꾼다. 형식 함수를 주지 않으면 기본 숫자 형식(소수 둘째 자리까지)을 쓴다 */
export function formatChartValue(value: number, format?: ValueFormat | undefined): string {
  return format ? format(value) : defaultFormat.format(value)
}

/** 비율을 백분율 글자로 바꾼다(예: 0.256 → 25.6%) */
export function formatRatio(ratio: number): string {
  return `${(ratio * 100).toFixed(1)}%`
}
