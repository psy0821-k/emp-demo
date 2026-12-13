import { safeCsvName } from '../csv-export/download-csv'
import { createXlsx } from './xlsx'

const XLSX_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

/** 엑셀 파일을 만들어 내려받는다. 브라우저 안에서만 만들고 서버로 보내지 않는다 */
export function downloadXlsx(name: string, headers: readonly string[], rows: readonly (readonly string[])[]): void {
  const url = URL.createObjectURL(new Blob([new Uint8Array(createXlsx(headers, rows))], { type: XLSX_TYPE }))
  const link = document.createElement('a')
  link.href = url
  link.download = `${safeCsvName(name)}.xlsx`
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
