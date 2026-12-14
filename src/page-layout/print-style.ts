/** 인쇄할 때 `className`을 붙인 영역만 종이에 남긴다 */
export const createPrintStyle = (className: string) => `@media print {
  body * { visibility: hidden; }
  .${className}, .${className} * { visibility: visible; }
  .${className} { position: absolute; top: 0; left: 0; }
}`
