import { CSV_BOM } from './csv'

/** 파일 이름에 쓸 수 없는 글자를 걸러 낸다. 쓸 수 있는 글자가 없으면 `export`다 */
export function safeCsvName(name: string): string {
  const cleaned = name.replace(/[^A-Za-z0-9가-힣._-]/g, '_').replace(/^\.+/, '').slice(0, 60)
  return cleaned === '' ? 'export' : cleaned
}

/** CSV 본문을 파일로 내려받는다. 브라우저 안에서만 만들어 저장하고 서버로 보내지 않는다 */
export function downloadCsv(name: string, csv: string): void {
  const url = URL.createObjectURL(new Blob([CSV_BOM, csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `${safeCsvName(name)}.csv`
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
