interface ChartLegendItem {
  name: string
  color: string
  /** 이름 옆에 덧붙일 값(도넛의 값과 비율 등) */
  detail?: string | undefined
}

interface ChartLegendProps {
  items: readonly ChartLegendItem[]
}

/** 범례. 색 표시는 장식이고 이름이 글자로 함께 있어 색만으로 구분하지 않는다 */
export function ChartLegend({ items }: ChartLegendProps) {
  return (
    <ul style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 16px', margin: '8px 0 0', padding: 0, listStyle: 'none' }}>
      {items.map((item, index) => (
        <li key={`${index}-${item.name}`} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span aria-hidden="true" style={{ width: 12, height: 12, borderRadius: 2, background: item.color }} />
          <span>{item.name}</span>
          {item.detail !== undefined && <span style={{ opacity: 0.7 }}>{item.detail}</span>}
        </li>
      ))}
    </ul>
  )
}
