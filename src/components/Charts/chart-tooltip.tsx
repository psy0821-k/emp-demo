interface ChartTooltipRow {
  name: string
  color: string
  value: string
}

interface ChartTooltipProps {
  /** 차트 너비에 대한 가운데 위치(0~100) */
  leftPercent: number
  title: string
  rows: readonly ChartTooltipRow[]
}

/** 마우스를 올렸을 때 보이는 값 설명. 마우스 전용이며 같은 값은 표로 보기에서 볼 수 있다 */
export function ChartTooltip({ leftPercent, title, rows }: ChartTooltipProps) {
  const clamped = Math.min(85, Math.max(15, leftPercent))
  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: `${clamped}%`,
        transform: 'translateX(-50%)',
        pointerEvents: 'none',
        padding: '6px 10px',
        background: 'var(--emp-color-surface, #fff)',
        color: 'var(--emp-color-text, #222)',
        border: '1px solid var(--emp-color-border, #ccc)',
        borderRadius: 4,
        boxShadow: '0 2px 6px var(--emp-color-shadow, rgba(0, 0, 0, 0.15))',
        fontSize: 12,
        whiteSpace: 'nowrap',
      }}
    >
      <div style={{ fontWeight: 600 }}>{title}</div>
      {rows.map((row, index) => (
        <div key={`${index}-${row.name}`} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: 2, background: row.color }} />
          <span>
            {row.name}: {row.value}
          </span>
        </div>
      ))}
    </div>
  )
}
