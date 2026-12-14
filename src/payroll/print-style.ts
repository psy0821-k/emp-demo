import { createPrintStyle } from '../page-layout/print-style'

/** 인쇄할 때는 이 이름이 붙은 표만 남긴다 */
export const PRINT_CLASS = 'payroll-print'

export const PRINT_STYLE = createPrintStyle(PRINT_CLASS)
