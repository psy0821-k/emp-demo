import type { EmployeeText, EmployeeTextKey, EmployeeTextValues } from './employee-text-keys'

import ko from './ko/employee.json'
import en from './en/employee.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<EmployeeTextKey>(ko, en)

/** 문구 안의 `{label}`, `{limit}` 자리를 채운다 */
function fill(message: string, values: EmployeeTextValues | undefined): string {
  if (values === undefined) return message
  return message.replace('{label}', values.label ?? '').replace('{limit}', values.limit === undefined ? '' : String(values.limit))
}

export const employeeText: EmployeeText = (key, values) => fill(MESSAGES(key), values)

/** 직원 화면 문구 */
export function useEmployeeText(): EmployeeText {
  return employeeText
}
