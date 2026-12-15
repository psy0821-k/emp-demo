/** 서로 구분하기 쉬운 기본 색 8개(색각 이상이 있어도 구분하기 쉬운 조합) */
export const CHART_PALETTE: readonly string[] = ['#0072b2', '#e69f00', '#009e73', '#d55e00', '#56b4e9', '#cc79a7', '#8c8c8c', '#b8a800']

/** 한 차트에 그릴 수 있는 상한. 넘으면 앞부분만 그리고 전체는 표로 보기에서 본다 */
export const MAX_CATEGORIES = 200
export const MAX_SERIES = 12
export const MAX_SLICES = 12
