/** 인쇄할 때는 이 이름이 붙은 표만 남긴다 */
export const PRINT_CLASS = 'payroll-print'

export const PRINT_STYLE = `@media print {
  body * { visibility: hidden; }
  .${PRINT_CLASS}, .${PRINT_CLASS} * { visibility: visible; }
  .${PRINT_CLASS} { position: absolute; top: 0; left: 0; }
}`
