import { useState } from 'react'
import type { ReactNode } from 'react'
import { ChartLegend } from './chart-legend'
import { formatChartValue } from '../../utils/chart-format'
import { mapToRange, niceScale } from '../../utils/chart-scale'
import { ChartTooltip } from './chart-tooltip'
import { useChartText } from '../../locales/chart-text'
import type { PreparedCartesian, ValueFormat } from '../../types/chart-types'

const WIDTH = 640
const MARGIN = { top: 16, right: 16, bottom: 32, left: 56 }
const MIN_LABEL_GAP = 56

/** 막대, 선이 위치를 계산할 때 쓰는 값 */
export interface ChartGeometry {
  bandWidth: number
  bandStart: (index: number) => number
  y: (value: number) => number
  baselineY: number
}

interface CartesianFrameProps {
  label: string
  prepared: PreparedCartesian
  height: number
  /** 참이면 0을 항상 범위에 넣는다(막대). 선은 값 범위에 맞춘다 */
  includeZero: boolean
  valueFormat?: ValueFormat | undefined
  children: (geometry: ChartGeometry) => ReactNode
}

/** 막대, 선 차트의 공통 틀: 눈금과 가로 이름, 범례, 마우스 툴팁, 빈 데이터와 일부만 그림 안내 */
export function CartesianFrame({ label, prepared, height, includeZero, valueFormat, children }: CartesianFrameProps) {
  const text = useChartText()
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  if (!prepared.hasValues || prepared.categories.length === 0) return <p role="status">{text('empty')}</p>

  const count = prepared.categories.length
  const plotWidth = WIDTH - MARGIN.left - MARGIN.right
  const plotHeight = height - MARGIN.top - MARGIN.bottom
  const scale = niceScale(
    prepared.series.flatMap((series) => series.values.filter((value): value is number => value !== null)),
    includeZero,
  )
  const bandWidth = plotWidth / count
  const bandStart = (index: number) => MARGIN.left + index * bandWidth
  const y = (value: number) => mapToRange(value, scale, MARGIN.top + plotHeight, MARGIN.top)
  const baselineY = y(Math.min(Math.max(0, scale.min), scale.max))
  const labelEvery = Math.max(1, Math.ceil(MIN_LABEL_GAP / bandWidth))
  const activeCategory = activeIndex === null ? undefined : prepared.categories[activeIndex]

  return (
    <div style={{ position: 'relative' }}>
      <svg role="img" aria-label={label} viewBox={`0 0 ${WIDTH} ${height}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
        {scale.ticks.map((tick) => (
          <g key={tick}>
            <line x1={MARGIN.left} x2={WIDTH - MARGIN.right} y1={y(tick)} y2={y(tick)} stroke="currentColor" strokeOpacity={0.15} />
            <text x={MARGIN.left - 6} y={y(tick)} textAnchor="end" dominantBaseline="middle" fontSize={11} fill="currentColor">
              {formatChartValue(tick, valueFormat)}
            </text>
          </g>
        ))}
        {prepared.categories.map((category, index) =>
          index % labelEvery === 0 ? (
            <text
              key={`${index}-${category}`}
              x={bandStart(index) + bandWidth / 2}
              y={height - MARGIN.bottom + 18}
              textAnchor="middle"
              fontSize={11}
              fill="currentColor"
            >
              {category}
            </text>
          ) : null,
        )}
        {children({ bandWidth, bandStart, y, baselineY })}
        {prepared.categories.map((category, index) => (
          <rect
            key={`hit-${index}-${category}`}
            x={bandStart(index)}
            y={MARGIN.top}
            width={bandWidth}
            height={plotHeight}
            fill="transparent"
            onMouseEnter={() => setActiveIndex(index)}
            onMouseLeave={() => setActiveIndex(null)}
          />
        ))}
      </svg>
      {activeIndex !== null && activeCategory !== undefined && (
        <ChartTooltip
          leftPercent={((bandStart(activeIndex) + bandWidth / 2) / WIDTH) * 100}
          title={activeCategory}
          rows={prepared.series.map((series) => {
            const value = series.values[activeIndex]
            return {
              name: series.name,
              color: series.color,
              value: value === null || value === undefined ? '-' : formatChartValue(value, valueFormat),
            }
          })}
        />
      )}
      <ChartLegend items={prepared.series.map((series) => ({ name: series.name, color: series.color }))} />
      {prepared.truncated && <p role="status">{text('truncated')}</p>}
    </div>
  )
}
