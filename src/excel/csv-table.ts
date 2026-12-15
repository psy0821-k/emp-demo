import { isBlankRecord } from './csv-parse'

export interface CsvTableRow {
  /** 머리글 다음 줄부터 세는 행 번호(1부터). 빈 줄도 번호를 차지해 파일의 위치와 맞는다 */
  row: number
  /** 머리글 이름으로 찾는 칸의 값. 모자란 칸은 빈 글자다 */
  cells: Record<string, string>
}

export type CsvTable = { ok: true; rows: CsvTableRow[] } | { ok: false; missing: string[] }

/**
 * 첫 행을 머리글로 읽어 `columns`가 모두 있는지 확인하고 나머지 행을 머리글 이름으로 찾을 수 있게 만든다.
 * 열 순서는 달라도 되고 `columns`에 없는 열은 무시한다. 빈 행은 건너뛴다.
 */
export function readCsvTable(records: readonly (readonly string[])[], columns: readonly string[]): CsvTable {
  const header = (records[0] ?? []).map((cell) => cell.trim())
  const missing = columns.filter((column) => !header.includes(column))
  if (missing.length > 0) return { ok: false, missing }
  const rows = records.slice(1).flatMap((record, index): CsvTableRow[] => {
    if (isBlankRecord(record)) return []
    const cells = Object.fromEntries(columns.map((column) => [column, record[header.indexOf(column)] ?? '']))
    return [{ row: index + 1, cells }]
  })
  return { ok: true, rows }
}

const YES = new Set(['예', 'y', 'yes', 'true', '1', 'o'])
const NO = new Set(['아니오', 'n', 'no', 'false', '0', 'x'])

/** 예, 아니오 칸을 'true' 또는 'false'로 바꾼다. 비어 있으면 `whenBlank`, 알 수 없는 글자는 undefined */
export function parseYesNo(value: string, whenBlank: boolean): 'true' | 'false' | undefined {
  const word = value.trim().toLowerCase()
  if (word === '') return whenBlank ? 'true' : 'false'
  if (YES.has(word)) return 'true'
  return NO.has(word) ? 'false' : undefined
}
