import { readCsvTable } from '../csv-import/csv-table'
import { IMPORT_MAX_ROWS } from '../csv-import/import-types'
import type { RowError } from '../csv-import/import-types'

export type RowResult<TValue> = { ok: true; value: TValue } | { ok: false; message: string }

export type SheetParse<TValue> =
  | { ok: true; rows: { row: number; value: TValue }[]; errors: RowError[] }
  /** 파일 전체의 문제: 머리글이 빠짐, 행이 없음, 행이 너무 많음 */
  | { ok: false; reason: 'columns' | 'empty' | 'tooMany'; missing: string[] }

/** 첫 행을 머리글로 읽고 나머지 행을 `toValue`로 바꾼다. 틀린 행은 행 번호와 함께 모은다 */
export function parseSheet<TValue>(
  records: readonly (readonly string[])[],
  columns: readonly string[],
  toValue: (cells: Record<string, string>) => RowResult<TValue>,
): SheetParse<TValue> {
  const table = readCsvTable(records, columns)
  if (!table.ok) return { ok: false, reason: 'columns', missing: table.missing }
  if (table.rows.length === 0) return { ok: false, reason: 'empty', missing: [] }
  if (table.rows.length > IMPORT_MAX_ROWS) return { ok: false, reason: 'tooMany', missing: [] }
  const rows: { row: number; value: TValue }[] = []
  const errors: RowError[] = []
  for (const { row, cells } of table.rows) {
    const result = toValue(cells)
    if (result.ok) rows.push({ row, value: result.value })
    else errors.push({ row, message: result.message })
  }
  return { ok: true, rows, errors }
}
