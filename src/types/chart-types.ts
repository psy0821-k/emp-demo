/** 막대, 선 차트의 계열 하나(예: 올해 매출). 값은 가로 축 이름(categories)과 같은 순서다 */
export interface ChartSeries {
  name: string
  /** 숫자가 아니거나 비어 있는 값은 빈 값으로 본다 */
  values: readonly (number | null | undefined)[]
  /** 색(`#rrggbb`, `rgb()`, `hsl()`, `var(--이름)` 형태만 허용). 없거나 허용되지 않으면 기본 팔레트 색 */
  color?: string | undefined
}

/** 막대, 선 차트의 데이터 */
export interface CartesianChartData {
  categories: readonly string[]
  series: readonly ChartSeries[]
}

/** 도넛 차트의 조각 하나 */
export interface DonutSlice {
  label: string
  value: number
  color?: string | undefined
}

/** 숫자를 화면에 보일 글자로 바꾸는 함수. 없으면 기본 숫자 형식을 쓴다 */
export type ValueFormat = (value: number) => string

/** 그릴 수 있게 정리된 계열 */
export interface PreparedSeries {
  name: string
  color: string
  values: (number | null)[]
}

/** 그릴 수 있게 정리된 막대, 선 차트 데이터 */
export interface PreparedCartesian {
  categories: string[]
  series: PreparedSeries[]
  /** 그릴 수 있는 값이 하나라도 있는지 */
  hasValues: boolean
  /** 상한 때문에 일부만 정리했는지 */
  truncated: boolean
}

/** 그릴 수 있게 정리된 도넛 조각 */
export interface PreparedSlice {
  label: string
  value: number
  color: string
  /** 전체에서 차지하는 비율(0 초과 1 이하) */
  ratio: number
}

export interface PreparedDonut {
  slices: PreparedSlice[]
  total: number
  truncated: boolean
}
