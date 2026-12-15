import { z } from 'zod'
import { ApiError } from '../api/api-error'

import { IMPORT_MAX_ROWS } from '../configs/limits'
/** 확인이 필요한 행 하나. `row`는 머리글 다음 줄부터 세는 행 번호다 */
export interface RowError {
  row: number
  message: string
}

/** 파일을 읽고 확인한 결과 */
export interface ImportParse<Row> {
  /** 등록할 행(오류가 있으면 쓰지 않는다) */
  rows: Row[]
  /** `rows`의 각 행이 파일의 몇 번째 행인지(서버 오류의 행 번호를 파일의 행 번호로 바꾸는 데 쓴다) */
  rowNumbers: number[]
  errors: RowError[]
  /** 머리글이 다르거나 행이 없는 등 파일 전체의 문제. 있으면 행 오류는 비어 있다 */
  fileError?: string | undefined
}

const rowErrorsSchema = z.object({
  rowErrors: z.array(z.object({ row: z.number().int().positive(), message: z.string() })).max(IMPORT_MAX_ROWS),
})

/** 서버가 일괄 등록을 거절하며 준 행별 오류(`{ rowErrors: [{ row, message }] }`). 없거나 모양이 다르면 빈 목록이다 */
export function readRowErrors(error: unknown): RowError[] {
  if (!(error instanceof ApiError)) return []
  const parsed = rowErrorsSchema.safeParse(error.body)
  return parsed.success ? parsed.data.rowErrors : []
}

/** 파일의 행 번호가 `rowNumbers[index]`이므로 서버가 센 행 번호(1부터)를 파일의 행 번호로 바꾼다 */
export const toFileRow = (serverRow: number, rowNumbers: readonly number[]): number => rowNumbers[serverRow - 1] ?? serverRow
