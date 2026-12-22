import type { PayrollText, PayrollTextKey } from './payroll-text-keys'

import ko from './ko/payroll.json'
import en from './en/payroll.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<PayrollTextKey>(ko, en)

export const payrollText: PayrollText = (key) => MESSAGES(key)

/** 급여 화면 문구 */
export function usePayrollText(): PayrollText {
  return payrollText
}
