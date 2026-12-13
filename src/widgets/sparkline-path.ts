/**
 * 스파크라인의 꺾은선 좌표(SVG polyline의 points). 값이 클수록 위에 그린다.
 * 비정상 값은 걸러 내고, 유효한 값이 2개 미만이면 빈 문자열이다. 값이 모두 같으면 가운데 선이다.
 */
export function buildSparklinePoints(values: readonly number[], width: number, height: number, padding = 2): string {
  const valid = values.filter(Number.isFinite)
  if (valid.length < 2) return ''
  const min = Math.min(...valid)
  const max = Math.max(...valid)
  const range = max - min
  const innerWidth = width - padding * 2
  const innerHeight = height - padding * 2
  return valid
    .map((value, index) => {
      const x = padding + (index * innerWidth) / (valid.length - 1)
      const y = range === 0 ? height / 2 : padding + innerHeight - ((value - min) / range) * innerHeight
      return `${x.toFixed(2)},${y.toFixed(2)}`
    })
    .join(' ')
}
