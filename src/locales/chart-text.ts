import type { ChartText, ChartTextKey } from './chart-text-keys'

import ko from './ko/chart.json'
import en from './en/chart.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<ChartTextKey>(ko, en)

export const chartText: ChartText = (key) => MESSAGES(key)

/** 차트 화면 문구 */
export function useChartText(): ChartText {
  return chartText
}
