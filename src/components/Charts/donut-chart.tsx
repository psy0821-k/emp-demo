import { useState } from 'react'
import { ChartLegend } from './chart-legend'
import { prepareDonutSlices } from '../../utils/chart-data'
import { formatChartValue, formatRatio } from '../../utils/chart-format'
import { useChartText } from '../../locales/chart-text'
import type { DonutSlice, ValueFormat } from '../../types/chart-types'

interface DonutChartProps {
  /** 차트 이름(화면 낭독기용). 값은 표로 보기(`ChartDataTable`)에서 볼 수 있다 */
  label: string
  slices: readonly DonutSlice[]
  valueFormat?: ValueFormat | undefined
  size?: number | undefined
}

const THICKNESS = 0.22

/** 도넛 차트(직접 SVG). 0 이하와 숫자가 아닌 값은 빼고 그리며, 가운데에는 합계나 마우스를 올린 조각의 값을 보인다 */
export function DonutChart({ label, slices, valueFormat, size = 240 }: DonutChartProps) {
  const text = useChartText()
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const prepared = prepareDonutSlices(slices)
  if (prepared.slices.length === 0) return <p role="status">{text('empty')}</p>

  const radius = size / 2 - (size * THICKNESS) / 2
  const circumference = 2 * Math.PI * radius
  const active = activeIndex === null ? undefined : prepared.slices[activeIndex]
  // 조각마다 앞 조각들의 길이를 더한 시작 위치
  const starts = prepared.slices.map((_, index) =>
    prepared.slices.slice(0, index).reduce((sum, slice) => sum + slice.ratio * circumference, 0),
  )

  return (
    <div>
      <svg
        role="img"
        aria-label={label}
        viewBox={`0 0 ${size} ${size}`}
        style={{ width: '100%', maxWidth: size, height: 'auto', display: 'block' }}
      >
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          {prepared.slices.map((slice, index) => {
            const length = slice.ratio * circumference
            return (
              <circle
                key={`${index}-${slice.label}`}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth={size * THICKNESS}
                strokeDasharray={`${length} ${circumference - length}`}
                strokeDashoffset={-(starts[index] ?? 0)}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(null)}
              />
            )
          })}
        </g>
        <text x={size / 2} y={size / 2 - 6} textAnchor="middle" fontSize={12} fill="currentColor">
          {active ? active.label : text('totalLabel')}
        </text>
        <text x={size / 2} y={size / 2 + 14} textAnchor="middle" fontSize={16} fontWeight={600} fill="currentColor">
          {formatChartValue(active ? active.value : prepared.total, valueFormat)}
        </text>
      </svg>
      <ChartLegend
        items={prepared.slices.map((slice) => ({
          name: slice.label,
          color: slice.color,
          detail: `${formatChartValue(slice.value, valueFormat)} (${formatRatio(slice.ratio)})`,
        }))}
      />
      {prepared.truncated && <p role="status">{text('truncated')}</p>}
    </div>
  )
}
