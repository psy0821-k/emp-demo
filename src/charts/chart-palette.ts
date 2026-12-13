/** 서로 구분하기 쉬운 기본 색 8개(색각 이상이 있어도 구분하기 쉬운 조합) */
export const CHART_PALETTE: readonly string[] = [
  '#0072b2',
  '#e69f00',
  '#009e73',
  '#d55e00',
  '#56b4e9',
  '#cc79a7',
  '#8c8c8c',
  '#b8a800',
]

/** 순서에 맞는 기본 색. 계열이 팔레트보다 많으면 돌려 쓴다 */
export function paletteColor(index: number): string {
  return CHART_PALETTE[((index % CHART_PALETTE.length) + CHART_PALETTE.length) % CHART_PALETTE.length] ?? '#0072b2'
}

const HEX_COLOR = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i
// 괄호 안에는 숫자와 구분 기호만 허용한다(url(), 문자열, 따옴표가 들어갈 수 없다)
const FUNCTION_COLOR = /^(?:rgb|rgba|hsl|hsla)\(\s*[\d.]+%?(?:\s*[,\s/]\s*[\d.]+%?){2,3}\s*\)$/i
const VARIABLE_COLOR = /^var\(--[a-z0-9_-]+\)$/i
const MAX_COLOR_LENGTH = 64

/** 허용된 형태의 색이면 그대로, 아니면 기본 색을 돌려준다. 서버가 준 문자열이 스타일로 들어가는 것을 막는다 */
export function sanitizeColor(color: string | null | undefined, fallback: string): string {
  if (typeof color !== 'string') return fallback
  const value = color.trim()
  if (value === '' || value.length > MAX_COLOR_LENGTH) return fallback
  return HEX_COLOR.test(value) || FUNCTION_COLOR.test(value) || VARIABLE_COLOR.test(value) ? value : fallback
}
