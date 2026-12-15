import type { CSSProperties } from 'react'
import { computeTrend, formatTrendPercent, trendTone } from './trend'
import type { GoodDirection, TrendDirection, TrendTone } from './trend'
import { useLocale } from '../../hooks/useLocale'
import { useBadgeText } from './badge-text'
import type { BadgeTextKey } from './badge-text-keys'

interface TrendBadgeProps {
  current: number
  previous: number
  /** 어느 쪽으로 움직이면 좋은 지표인지. 기본 'up'(매출). 비용, 오류 건수는 'down' */
  goodDirection?: GoodDirection | undefined
}

const TONE_COLORS: Record<TrendTone, string> = {
  good: 'var(--emp-color-success, #15803d)',
  bad: 'var(--emp-color-danger, #b91c1c)',
  neutral: 'var(--emp-color-muted, #6b7280)',
}

const SYMBOLS: Record<TrendDirection, string> = { up: '▲', down: '▼', flat: '–' }

const LABEL_KEYS: Record<TrendDirection, BadgeTextKey> = {
  up: 'increase',
  down: 'decrease',
  flat: 'unchanged',
}

/**
 * 이전 값 대비 증감 표시(예: ▲ 5.2% 증가). 좋은 변화는 초록, 나쁜 변화는 빨강, 변화 없음은 회색이며
 * 색만으로 구분하지 않고 기호와 글자를 함께 보인다. 값이 비정상이면 아무것도 그리지 않는다.
 */
export function TrendBadge({ current, previous, goodDirection = 'up' }: TrendBadgeProps) {
  const text = useBadgeText()
  const locale = useLocale()
  const trend = computeTrend(current, previous)
  if (trend === undefined) return null

  const style: CSSProperties = { color: TONE_COLORS[trendTone(trend.direction, goodDirection)], fontWeight: 600 }
  return (
    <span style={style}>
      <span aria-hidden="true">{SYMBOLS[trend.direction]}</span>{' '}
      {trend.percent !== undefined && `${formatTrendPercent(trend.percent, locale)} `}
      {text(LABEL_KEYS[trend.direction])}
    </span>
  )
}
