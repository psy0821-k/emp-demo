import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'

/** 압축을 푼 파일 하나의 크기 한계. 작은 파일이 크게 부풀어 화면이 멈추지 않게 한다 */
const MAX_ENTRY_BYTES = 10 * 1024 * 1024
const MAX_ROWS = 10_000
const MAX_COLUMNS = 100

const XML_HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
const NS = 'http://schemas.openxmlformats.org'

const PARTS: Record<string, string> = {
  '[Content_Types].xml': `<Types xmlns="${NS}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`,
  '_rels/.rels': `<Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="rId1" Type="${NS}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
  'xl/workbook.xml': `<workbook xmlns="${NS}/spreadsheetml/2006/main" xmlns:r="${NS}/officeDocument/2006/relationships"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>`,
  'xl/_rels/workbook.xml.rels': `<Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="rId1" Type="${NS}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`,
}

/** XML에 담을 수 있는 글자인지. 탭과 줄바꿈이 아닌 제어 문자는 담을 수 없다 */
const isXmlSafe = (letter: string): boolean => letter >= ' ' || letter === '\t' || letter === '\n' || letter === '\r'

const escapeXml = (value: string): string =>
  [...value].filter(isXmlSafe).join('').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }

const unescapeXml = (value: string): string =>
  value.replace(/&(#x?[0-9a-fA-F]+|[a-z]+);/g, (whole, name: string) => {
    if (!name.startsWith('#')) return ENTITIES[name] ?? whole
    const code = name.startsWith('#x') ? parseInt(name.slice(2), 16) : Number(name.slice(1))
    return code <= 0x10ffff ? String.fromCodePoint(code) : whole
  })

function columnName(index: number): string {
  const letter = String.fromCharCode(65 + (index % 26))
  return index < 26 ? letter : `${columnName(Math.floor(index / 26) - 1)}${letter}`
}

const columnIndex = (name: string): number => [...name].reduce((total, letter) => total * 26 + letter.charCodeAt(0) - 64, 0) - 1

/**
 * 머리글과 행으로 .xlsx 파일을 만든다. 모든 칸은 글자로 저장해 `=`로 시작해도 수식으로 실행되지 않고
 * 앞자리 0(사번, 전화번호)이 사라지지 않는다.
 */
export function createXlsx(headers: readonly string[], rows: readonly (readonly string[])[]): Uint8Array {
  const body = [headers, ...rows]
    .map((row, rowIndex) => {
      const cells = row.map(
        (value, index) =>
          `<c r="${columnName(index)}${rowIndex + 1}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`,
      )
      return `<row r="${rowIndex + 1}">${cells.join('')}</row>`
    })
    .join('')
  const parts = {
    ...PARTS,
    'xl/worksheets/sheet1.xml': `<worksheet xmlns="${NS}/spreadsheetml/2006/main"><sheetData>${body}</sheetData></worksheet>`,
  }
  return zipSync(Object.fromEntries(Object.entries(parts).map(([name, xml]) => [name, strToU8(XML_HEAD + xml)])))
}

/** 요소 안의 모든 `<t>` 글자를 잇는다. 발음 표기(`rPh`)는 뺀다 */
const readTexts = (xml: string): string =>
  unescapeXml(
    [...xml.replace(/<rPh[\s\S]*?<\/rPh>/g, '').matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((match) => match[1] ?? '').join(''),
  )

function readCell(attributes: string, inner: string, shared: readonly string[]): string {
  const type = /\bt="(\w+)"/.exec(attributes)?.[1]
  if (type === 'inlineStr') return readTexts(inner)
  const value = unescapeXml(/<v(?:\s[^>]*)?>([\s\S]*?)<\/v>/.exec(inner)?.[1] ?? '')
  return type === 's' ? (shared[Number(value)] ?? '') : value
}

function readRow(inner: string, shared: readonly string[]): string[] {
  const row: string[] = []
  for (const [, attributes = '', content = ''] of inner.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
    const letters = /\br="([A-Z]+)\d+"/.exec(attributes)?.[1]
    const index = letters === undefined ? row.length : columnIndex(letters)
    if (index >= MAX_COLUMNS) continue
    while (row.length < index) row.push('')
    row[index] = readCell(attributes, content, shared)
  }
  return row
}

/** .xlsx의 첫 시트를 행과 칸으로 읽는다. 엑셀 파일이 아니면 던진다 */
export function readXlsx(data: Uint8Array): string[][] {
  const files = unzipSync(data, { filter: (file) => file.name.startsWith('xl/') && file.originalSize <= MAX_ENTRY_BYTES })
  const sheetName = Object.keys(files)
    .filter((name) => /^xl\/worksheets\/[^/]+\.xml$/.test(name))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))[0]
  const sheet = sheetName === undefined ? undefined : files[sheetName]
  if (sheet === undefined) throw new Error('시트를 찾을 수 없습니다.')
  const strings = files['xl/sharedStrings.xml']
  const shared =
    strings === undefined ? [] : [...strFromU8(strings).matchAll(/<si>([\s\S]*?)<\/si>/g)].map((match) => readTexts(match[1] ?? ''))
  const rows: string[][] = []
  for (const [, attributes = '', inner = ''] of strFromU8(sheet).matchAll(/<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g)) {
    const number = Number(/\br="(\d+)"/.exec(attributes)?.[1] ?? rows.length + 1)
    if (number > MAX_ROWS) break
    while (rows.length < number - 1) rows.push([])
    rows.push(readRow(inner, shared))
  }
  return rows
}

/**
 * 날짜 칸을 `YYYY-MM-DD`로 바꾼다. 엑셀은 날짜를 1899-12-30부터 센 일수로 저장한다.
 * 알아볼 수 없는 글자는 그대로 돌려주어 검증에서 걸리게 한다.
 */
export function toDateText(value: string): string {
  const word = value.trim()
  if (/^\d{5}(\.\d+)?$/.test(word))
    return new Date(Date.UTC(1899, 11, 30) + Math.floor(Number(word)) * 86_400_000).toISOString().slice(0, 10)
  const parts = /^(\d{4})[-./](\d{1,2})[-./](\d{1,2})$/.exec(word)
  return parts === null ? word : `${parts[1]}-${parts[2]?.padStart(2, '0')}-${parts[3]?.padStart(2, '0')}`
}
