export interface ChartScale {
  min: number
  max: number
  /** 눈금 값(작은 값부터) */
  ticks: number[]
}

const MAX_TICKS = 50

/** 1, 2, 5의 배수 중 가장 가까운 큰 간격 */
function niceStep(rawStep: number): number {
  const exponent = Math.floor(Math.log10(rawStep))
  const base = 10 ** exponent
  const fraction = rawStep / base
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10
  return nice * base
}

/**
 * 값 범위에 맞는 눈금을 만든다. 값이 없거나 모두 같아도(0 포함) 0으로 나누지 않는다.
 * `includeZero`가 참이면 0을 항상 범위에 넣는다(막대 차트의 기준선).
 */
export function niceScale(values: readonly number[], includeZero: boolean, tickCount = 5): ChartScale {
  const finite = values.filter((value) => Number.isFinite(value))
  if (finite.length === 0) return { min: 0, max: 1, ticks: [0, 1] }

  let low = Math.min(...finite)
  let high = Math.max(...finite)
  if (includeZero) {
    low = Math.min(low, 0)
    high = Math.max(high, 0)
  }
  if (low === high) {
    // 모두 같은 값이면 그 값을 가운데쯤 두고 범위를 만든다
    high = low === 0 ? 1 : low + Math.abs(low)
    low = low === 0 ? 0 : low - Math.abs(low) * (includeZero ? 0 : 1)
  }

  const step = niceStep((high - low) / Math.max(1, tickCount - 1))
  const min = Math.floor(low / step) * step
  const max = Math.ceil(high / step) * step
  const ticks: number[] = []
  for (let index = 0; index <= MAX_TICKS; index += 1) {
    const tick = Number((min + index * step).toPrecision(12))
    if (tick > max + step / 1e6) break
    ticks.push(tick)
  }
  return { min: ticks[0] ?? min, max: ticks[ticks.length - 1] ?? max, ticks }
}

/** 값을 눈금 범위 안의 위치(from에서 to 사이)로 바꾼다. 범위가 0이면 가운데를 돌려준다 */
export function mapToRange(value: number, scale: ChartScale, from: number, to: number): number {
  const span = scale.max - scale.min
  if (span === 0) return (from + to) / 2
  return from + ((value - scale.min) / span) * (to - from)
}
