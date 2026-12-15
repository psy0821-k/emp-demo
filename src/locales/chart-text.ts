import type { ChartText, ChartTextKey } from './chart-text-keys'

const MESSAGES: Record<ChartTextKey, string> = {
  empty: '표시할 데이터가 없습니다.',
  truncated: '일부 데이터만 그렸습니다. 전체 값은 표로 확인해 주세요.',
  categoryHeader: '구분',
  labelHeader: '항목',
  valueHeader: '값',
  ratioHeader: '비율',
  totalLabel: '합계',
}

export const chartText: ChartText = (key) => MESSAGES[key]

/** 차트 화면 문구 */
export function useChartText(): ChartText {
  return chartText
}
