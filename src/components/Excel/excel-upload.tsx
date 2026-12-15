import { useState } from 'react'
import { downloadXlsx } from '../../utils/download-xlsx'
import { useExcelText } from '../../locales/excel-text'
import { parseSheet } from '../../utils/parse-sheet'
import type { RowResult, SheetParse } from '../../utils/parse-sheet'
import { readXlsx } from '../../utils/xlsx'

import { IMPORT_MAX_BYTES, MAX_SHOWN_ERRORS } from '../../configs/limits'
interface ExcelUploadProps<TValue> {
  /** 양식 파일의 이름 */
  name: string
  /** 파일에 있어야 하는 머리글 */
  columns: string[]
  /** 한 행을 등록할 값으로 바꾼다 */
  toValue: (cells: Record<string, string>) => RowResult<TValue>
  create: (value: TValue) => Promise<unknown>
  /** 한 건이라도 등록한 뒤에 부른다(목록 새로고침) */
  onDone: () => void
}

/**
 * 엑셀 일괄 등록. 모든 행이 올바를 때만 등록 버튼이 보인다.
 * 한 건씩 등록하며, 서버가 거절하면 거기서 멈추고 몇 건이 등록됐는지 알린다.
 */
export function ExcelUpload<TValue>({ name, columns, toValue, create, onDone }: ExcelUploadProps<TValue>) {
  const text = useExcelText()
  const [parsed, setParsed] = useState<SheetParse<TValue> | null>(null)
  const [message, setMessage] = useState('')
  const [isBusy, setIsBusy] = useState(false)
  // 등록한 뒤에 파일 입력칸을 비우려고 key를 바꾼다
  const [inputKey, setInputKey] = useState(0)

  const pick = async (file: File | undefined) => {
    setParsed(null)
    setMessage('')
    if (file === undefined) return
    if (file.size > IMPORT_MAX_BYTES) {
      setMessage(text('tooLarge'))
      return
    }
    try {
      setParsed(parseSheet(readXlsx(new Uint8Array(await file.arrayBuffer())), columns, toValue))
    } catch {
      setMessage(text('unreadable'))
    }
  }

  const register = async (rows: { row: number; value: TValue }[]) => {
    setIsBusy(true)
    let count = 0
    try {
      for (const { value } of rows) {
        await create(value)
        count += 1
      }
      setMessage(`${text('registered')}: ${count}`)
    } catch {
      setMessage(`${text('stopped')} ${text('failedRow')}: ${rows[count]?.row ?? ''}, ${text('registered')}: ${count}`)
    } finally {
      setParsed(null)
      setInputKey((current) => current + 1)
      setIsBusy(false)
      if (count > 0) onDone()
    }
  }

  return (
    <fieldset>
      <legend>{text('uploadTitle')}</legend>
      <button type="button" onClick={() => downloadXlsx(`${name}-template`, columns, [])}>
        {text('template')}
      </button>{' '}
      <label>
        {text('file')}{' '}
        <input key={inputKey} type="file" accept=".xlsx" disabled={isBusy} onChange={(event) => void pick(event.target.files?.[0])} />
      </label>
      {parsed?.ok === false && (
        <p role="alert">
          {text(parsed.reason === 'columns' ? 'missingColumns' : parsed.reason === 'empty' ? 'noRows' : 'tooMany')}{' '}
          {parsed.missing.join(', ')}
        </p>
      )}
      {parsed?.ok === true && parsed.errors.length > 0 && (
        <div role="alert">
          <p>{text('fixRows')}</p>
          <ul>
            {parsed.errors.slice(0, MAX_SHOWN_ERRORS).map((error) => (
              <li key={error.row}>
                {text('row')} {error.row}: {error.message}
              </li>
            ))}
          </ul>
        </div>
      )}
      {parsed?.ok === true && parsed.errors.length === 0 && (
        <button type="button" disabled={isBusy} onClick={() => void register(parsed.rows)}>
          {text(isBusy ? 'busy' : 'register')} ({parsed.rows.length})
        </button>
      )}
      <p role="status">{message}</p>
    </fieldset>
  )
}
