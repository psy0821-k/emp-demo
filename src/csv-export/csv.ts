/** 수식으로 해석될 수 있는 시작 글자. 엑셀 등에서 셀을 열 때 수식이 실행되지 않게 막는다 */
const FORMULA_START = /^[=+\-@\t\r]/

/** 셀 하나를 CSV 글자로 바꾼다. 수식 시작 글자는 앞에 작은따옴표를 붙이고, 쉼표, 따옴표, 줄바꿈은 따옴표로 감싼다 */
export function toCsvCell(value: string): string {
  const safe = FORMULA_START.test(value) ? `'${value}` : value
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

/** 머리글과 행으로 CSV 본문을 만든다. 줄바꿈은 `\r\n`이다 */
export function toCsv(headers: readonly string[], rows: readonly (readonly string[])[]): string {
  return [headers, ...rows].map((row) => row.map(toCsvCell).join(',')).join('\r\n')
}

/** 엑셀이 UTF-8 한글을 바르게 열도록 파일 맨 앞에 붙이는 표시(BOM) */
export const CSV_BOM = '﻿'
