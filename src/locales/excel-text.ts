import type { ExcelText, ExcelTextKey } from './excel-text-keys'

import ko from './ko/excel.json'
import en from './en/excel.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<ExcelTextKey>(ko, en)

export const excelText: ExcelText = (key) => MESSAGES(key)

/** 엑셀 화면 문구 */
export function useExcelText(): ExcelText {
  return excelText
}
