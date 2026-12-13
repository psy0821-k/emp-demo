import { paletteColor, sanitizeColor } from './chart-palette'
import type { CartesianChartData, DonutSlice, PreparedCartesian, PreparedDonut } from './chart-types'

/** 한 차트에 그릴 수 있는 상한. 넘으면 앞부분만 그리고 전체는 표로 보기에서 본다 */
export const MAX_CATEGORIES = 200
export const MAX_SERIES = 12
export const MAX_SLICES = 12

/** 이 크기를 넘는 값은 눈금 계산이 깨지므로 빈 값으로 본다 */
const MAX_ABS_VALUE = 1e15

/** 숫자가 아니거나(NaN, 무한대, null) 너무 큰 값은 null로 바꾼다 */
export function toChartNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= MAX_ABS_VALUE ? value : null
}

/** 막대, 선 차트 데이터를 그릴 수 있게 정리한다. 길이를 맞추고, 잘못된 값은 빈 값으로 두며, 상한을 적용한다 */
export function prepareCartesianData(data: CartesianChartData): PreparedCartesian {
  const categories = data.categories.slice(0, MAX_CATEGORIES).map((category) => String(category))
  const series = data.series.slice(0, MAX_SERIES).map((item, index) => ({
    name: String(item.name),
    color: sanitizeColor(item.color, paletteColor(index)),
    values: categories.map((_, position) => toChartNumber(item.values[position])),
  }))
  return {
    categories,
    series,
    hasValues: series.some((item) => item.values.some((value) => value !== null)),
    truncated: data.categories.length > MAX_CATEGORIES || data.series.length > MAX_SERIES,
  }
}

/** 도넛 조각을 그릴 수 있게 정리한다. 0 이하와 숫자가 아닌 값은 빼고, 합이 0이면 빈 데이터가 된다 */
export function prepareDonutSlices(slices: readonly DonutSlice[]): PreparedDonut {
  const valid = slices.flatMap((slice) => {
    const value = toChartNumber(slice.value)
    return value !== null && value > 0 ? [{ slice, value }] : []
  })
  const kept = valid.slice(0, MAX_SLICES)
  const total = kept.reduce((sum, item) => sum + item.value, 0)
  return {
    slices: kept.map(({ slice, value }, index) => ({
      label: String(slice.label),
      value,
      color: sanitizeColor(slice.color, paletteColor(index)),
      ratio: value / total,
    })),
    total,
    truncated: valid.length > MAX_SLICES,
  }
}
