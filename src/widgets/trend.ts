export type TrendDirection = 'up' | 'down' | 'flat'

/** 어느 쪽으로 움직이면 좋은 지표인지(매출은 up, 비용과 오류 건수는 down) */
export type GoodDirection = 'up' | 'down'

export type TrendTone = 'good' | 'bad' | 'neutral'

export interface Trend {
  direction: TrendDirection
  /** 변화율(%). 이전 값이 0이면 구할 수 없어 undefined */
  percent: number | undefined
}

/** 이전 값 대비 증감. 값이 비정상이면 undefined */
export function computeTrend(current: number, previous: number): Trend | undefined {
  if (!Number.isFinite(current) || !Number.isFinite(previous)) return undefined
  const delta = current - previous
  const direction: TrendDirection = delta > 0 ? 'up' : delta < 0 ? 'down' : 'flat'
  if (previous === 0) return { direction, percent: delta === 0 ? 0 : undefined }
  return { direction, percent: (Math.abs(delta) / Math.abs(previous)) * 100 }
}

/** 방향이 좋은 변화인지. 변화 없음은 중립이다 */
export function trendTone(direction: TrendDirection, goodDirection: GoodDirection): TrendTone {
  if (direction === 'flat') return 'neutral'
  return direction === goodDirection ? 'good' : 'bad'
}

/** 변화율 문구. 소수 첫째 자리까지 보인다(예: 5.2%) */
export function formatTrendPercent(percent: number, locale: string): string {
  const options: Intl.NumberFormatOptions = { maximumFractionDigits: 1 }
  let formatter: Intl.NumberFormat
  try {
    formatter = new Intl.NumberFormat(locale, options)
  } catch {
    formatter = new Intl.NumberFormat('ko-KR', options)
  }
  return `${formatter.format(percent)}%`
}
