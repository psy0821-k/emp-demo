import ko from './ko/hr-dashboard.json'
import en from './en/hr-dashboard.json'
import { createMessages } from '../i18n/create-messages'
import type { HrDashboardText, HrDashboardTextKey } from './hr-dashboard-text-keys'

const MESSAGES = createMessages<HrDashboardTextKey>(ko, en)

export const hrDashboardText: HrDashboardText = (key, values) => MESSAGES(key).replace('{period}', values?.period ?? '')

/** 인사 현황 대시보드 문구 */
export function useHrDashboardText(): HrDashboardText {
  return hrDashboardText
}
