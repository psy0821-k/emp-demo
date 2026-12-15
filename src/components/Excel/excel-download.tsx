import { useState } from 'react'
import { downloadXlsx } from '../../utils/download-xlsx'
import { useExcelText } from '../../locales/excel-text'

export interface ExcelSheet {
  headers: string[]
  rows: string[][]
  /** 상한 때문에 일부만 담았으면 참 */
  isTruncated?: boolean | undefined
}

/** 엑셀 내려받기 버튼. `load`가 지금 조건의 결과를 모아 준다. 처리 중에는 다시 누를 수 없다 */
export function ExcelDownload({ name, load }: { name: string; load: () => Promise<ExcelSheet> }) {
  const text = useExcelText()
  const [isBusy, setIsBusy] = useState(false)
  const [message, setMessage] = useState('')

  const run = async () => {
    setIsBusy(true)
    setMessage('')
    try {
      const sheet = await load()
      if (sheet.rows.length === 0) {
        setMessage(text('nothing'))
        return
      }
      downloadXlsx(name, sheet.headers, sheet.rows)
      if (sheet.isTruncated) setMessage(text('truncated'))
    } catch {
      setMessage(text('downloadFailed'))
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <>
      <button type="button" disabled={isBusy} onClick={() => void run()}>
        {text(isBusy ? 'busy' : 'download')}
      </button>
      <span role="status"> {message}</span>
    </>
  )
}
