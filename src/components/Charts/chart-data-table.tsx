import { toChartNumber } from '../../utils/chart-data'
import { formatChartValue, formatRatio } from '../../utils/chart-format'
import { useChartText } from '../../locales/chart-text'
import type { CartesianChartData, DonutSlice, ValueFormat } from '../../types/chart-types'

interface BaseProps {
  /** 표의 제목(화면 낭독기가 읽는다) */
  caption: string
  valueFormat?: ValueFormat | undefined
}

type ChartDataTableProps = BaseProps &
  ({ data: CartesianChartData; slices?: undefined } | { slices: readonly DonutSlice[]; data?: undefined })

const CELL_STYLE = { padding: '4px 12px', borderBottom: '1px solid var(--emp-color-border, #ddd)', textAlign: 'right' } as const
const HEAD_STYLE = { ...CELL_STYLE, fontWeight: 600 } as const

/** 차트와 같은 데이터를 표로 보여 준다. 화면 낭독기와 인쇄에 쓰며, 차트와 달리 상한 없이 전체를 보인다 */
export function ChartDataTable({ caption, valueFormat, data, slices }: ChartDataTableProps) {
  const text = useChartText()
  const show = (value: unknown) => {
    const number = toChartNumber(value)
    return number === null ? '-' : formatChartValue(number, valueFormat)
  }

  if (slices !== undefined) {
    // 차트와 같이 0 이하와 숫자가 아닌 값은 합계에 넣지 않는다
    const total = slices.reduce((sum, slice) => {
      const value = toChartNumber(slice.value)
      return value !== null && value > 0 ? sum + value : sum
    }, 0)
    return (
      <table style={{ borderCollapse: 'collapse' }}>
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col" style={{ ...HEAD_STYLE, textAlign: 'left' }}>
              {text('labelHeader')}
            </th>
            <th scope="col" style={HEAD_STYLE}>
              {text('valueHeader')}
            </th>
            <th scope="col" style={HEAD_STYLE}>
              {text('ratioHeader')}
            </th>
          </tr>
        </thead>
        <tbody>
          {slices.map((slice, index) => {
            const value = toChartNumber(slice.value)
            return (
              <tr key={`${index}-${slice.label}`}>
                <th scope="row" style={{ ...CELL_STYLE, textAlign: 'left', fontWeight: 400 }}>
                  {slice.label}
                </th>
                <td style={CELL_STYLE}>{show(slice.value)}</td>
                <td style={CELL_STYLE}>{value !== null && value > 0 && total > 0 ? formatRatio(value / total) : '-'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    )
  }

  return (
    <table style={{ borderCollapse: 'collapse' }}>
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col" style={{ ...HEAD_STYLE, textAlign: 'left' }}>
            {text('categoryHeader')}
          </th>
          {data.series.map((series, index) => (
            <th key={`${index}-${series.name}`} scope="col" style={HEAD_STYLE}>
              {series.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.categories.map((category, row) => (
          <tr key={`${row}-${category}`}>
            <th scope="row" style={{ ...CELL_STYLE, textAlign: 'left', fontWeight: 400 }}>
              {category}
            </th>
            {data.series.map((series, column) => (
              <td key={`${column}-${series.name}`} style={CELL_STYLE}>
                {show(series.values[row])}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
