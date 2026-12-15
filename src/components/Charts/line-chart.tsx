import { CartesianFrame } from './cartesian-frame'
import { prepareCartesianData } from '../../utils/chart-data'
import type { CartesianChartData, ValueFormat } from '../../types/chart-types'

interface LineChartProps {
  /** 차트 이름(화면 낭독기용). 값은 표로 보기(`ChartDataTable`)에서 볼 수 있다 */
  label: string
  data: CartesianChartData
  valueFormat?: ValueFormat | undefined
  height?: number | undefined
}

/** 선 차트(직접 SVG). 빈 값에서는 선을 끊는다. 값 범위에 맞춰 눈금을 잡으므로 0에서 시작하지 않을 수 있다 */
export function LineChart({ label, data, valueFormat, height = 320 }: LineChartProps) {
  const prepared = prepareCartesianData(data)
  return (
    <CartesianFrame label={label} prepared={prepared} height={height} includeZero={false} valueFormat={valueFormat}>
      {({ bandWidth, bandStart, y }) =>
        prepared.series.map((series, seriesIndex) => {
          const x = (index: number) => bandStart(index) + bandWidth / 2
          // 빈 값을 만나면 새 구간을 시작해 선을 끊는다
          const segments: string[][] = []
          let current: string[] = []
          series.values.forEach((value, index) => {
            if (value === null) {
              if (current.length > 0) segments.push(current)
              current = []
            } else {
              current.push(`${x(index)},${y(value)}`)
            }
          })
          if (current.length > 0) segments.push(current)
          return (
            <g key={`${seriesIndex}-${series.name}`} stroke={series.color} fill={series.color}>
              {segments.map((points, segmentIndex) =>
                points.length > 1 ? (
                  <polyline
                    key={segmentIndex}
                    points={points.join(' ')}
                    fill="none"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : null,
              )}
              {series.values.map((value, index) =>
                value === null ? null : <circle key={index} cx={x(index)} cy={y(value)} r={3} stroke="none" />,
              )}
            </g>
          )
        })
      }
    </CartesianFrame>
  )
}
