/** 파일 이름에 쓸 수 없는 글자를 걸러 낸다. 쓸 수 있는 글자가 없으면 `export`다 */
export function safeCsvName(name: string): string {
  const cleaned = name
    .replace(/[^A-Za-z0-9가-힣._-]/g, '_')
    .replace(/^\.+/, '')
    .slice(0, 60)
  return cleaned === '' ? 'export' : cleaned
}
