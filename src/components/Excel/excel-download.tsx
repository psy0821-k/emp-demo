import { useState } from 'react'
import { downloadXlsx } from '../../utils/download-xlsx'
import { useExcelText } from '../../locales/excel-text'
import { getServerError } from '../../utils/server-error'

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
    } catch (error) {
      // 원인을 알 수 있게 개발 중에는 콘솔에 남기고, 화면에는 서버가 준 문구를 덧붙인다
      if (import.meta.env.DEV) console.error('엑셀 내려받기 실패', error)
      setMessage(`${text('downloadFailed')} (${getServerError(error).message})`)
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
