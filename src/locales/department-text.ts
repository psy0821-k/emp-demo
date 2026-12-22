import type { DepartmentText, DepartmentTextKey } from './department-text-keys'

import ko from './ko/department.json'
import en from './en/department.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<DepartmentTextKey>(ko, en)

export const departmentText: DepartmentText = (key) => MESSAGES(key)

/** 부서 화면 문구 */
export function useDepartmentText(): DepartmentText {
  return departmentText
}
