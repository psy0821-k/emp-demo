import { buildSparklinePoints } from './sparkline-path'

interface SparklineProps {
  values: readonly number[]
  /** 화면 낭독기가 읽는 설명(예: '최근 7일 가입자 추이'). 필수 */
  label: string
  width?: number | undefined
  height?: number | undefined
}

/** 카드 안에 넣는 작은 추이선. 색은 글자색을 따른다. 유효한 값이 2개 미만이면 그리지 않는다 */
export function Sparkline({ values, label, width = 96, height = 28 }: SparklineProps) {
  const points = buildSparklinePoints(values, width, height)
  if (points === '') return null

  return (
    <svg role="img" aria-label={label} width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
