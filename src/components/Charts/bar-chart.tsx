import { CartesianFrame } from './cartesian-frame'
import { prepareCartesianData } from '../../utils/chart-data'
import type { CartesianChartData, ValueFormat } from '../../types/chart-types'

interface BarChartProps {
  /** 차트 이름(화면 낭독기용). 값은 표로 보기(`ChartDataTable`)에서 볼 수 있다 */
  label: string
  data: CartesianChartData
  valueFormat?: ValueFormat | undefined
  height?: number | undefined
}

/** 막대 차트(직접 SVG). 여러 계열은 가로 이름마다 나란히 그린다. 기준선은 0이고 음수는 기준선 아래로 그린다 */
export function BarChart({ label, data, valueFormat, height = 320 }: BarChartProps) {
  const prepared = prepareCartesianData(data)
  return (
    <CartesianFrame label={label} prepared={prepared} height={height} includeZero valueFormat={valueFormat}>
      {({ bandWidth, bandStart, y, baselineY }) => {
        const groupWidth = bandWidth * 0.7
        const barWidth = groupWidth / Math.max(1, prepared.series.length)
        return prepared.categories.map((category, index) => (
          <g key={`${index}-${category}`}>
            {prepared.series.map((series, seriesIndex) => {
              const value = series.values[index]
              if (value === null || value === undefined) return null
              const top = Math.min(y(value), baselineY)
              return (
                <rect
                  key={`${seriesIndex}-${series.name}`}
                  x={bandStart(index) + (bandWidth - groupWidth) / 2 + seriesIndex * barWidth}
                  y={top}
                  width={Math.max(1, barWidth - 2)}
                  height={Math.max(1, Math.abs(y(value) - baselineY))}
                  fill={series.color}
                />
              )
            })}
          </g>
        ))
      }}
    </CartesianFrame>
  )
}
