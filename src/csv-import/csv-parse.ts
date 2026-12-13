/** 내려받기가 수식 방지로 앞에 붙인 작은따옴표(`csv.ts`). 읽을 때는 다시 뗀다 */
const FORMULA_GUARD = /^'(?=[=+\-@\t\r])/

/** 엑셀이 UTF-8 파일 맨 앞에 붙이는 표시(BOM) */
const BOM = '﻿'

/**
 * CSV 글자를 행과 칸으로 나눈다. 따옴표로 감싼 칸 안의 쉼표, 줄바꿈, 겹따옴표("")를 읽고 줄바꿈은 `\r\n`, `\n`, `\r`을 모두 받는다.
 * 닫히지 않은 따옴표는 파일 끝까지를 한 칸으로 읽는다(그 뒤 행은 칸이 모자라 확인 단계에서 걸린다).
 * 빈 줄도 한 행으로 남긴다(행 번호가 파일의 위치와 어긋나지 않게 한다).
 */
export function parseCsv(input: string): string[][] {
  const text = input.startsWith(BOM) ? input.slice(1) : input
  const records: string[][] = []
  let row: string[] = []
  let cell = ''
  let isQuoted = false

  const endCell = () => {
    row.push(cell.replace(FORMULA_GUARD, ''))
    cell = ''
  }
  const endRow = () => {
    endCell()
    records.push(row)
    row = []
  }

  for (let index = 0; index < text.length; index += 1) {
    const char = text.charAt(index)
    if (isQuoted) {
      if (char !== '"') cell += char
      else if (text.charAt(index + 1) === '"') {
        cell += '"'
        index += 1
      } else isQuoted = false
    } else if (char === '"' && cell === '') isQuoted = true
    else if (char === ',') endCell()
    else if (char === '\n') endRow()
    else if (char === '\r') {
      if (text.charAt(index + 1) === '\n') index += 1
      endRow()
    } else cell += char
  }
  // 마지막 줄에 줄바꿈이 없으면 그 줄을 닫는다
  if (cell !== '' || row.length > 0 || isQuoted) endRow()
  return records
}

/** 모든 칸이 비어 있는 행(빈 줄, 엑셀이 남기는 `,,,` 줄) */
export const isBlankRecord = (record: readonly string[]): boolean => record.every((cell) => cell.trim() === '')
