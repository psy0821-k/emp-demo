/** 문서함 목 서버의 규칙. 실제 서버가 지켜야 할 규칙과 같다 */

const MAX_BYTES = 1024 * 1024
const ALLOWED_EXTENSIONS = ['pdf', 'png', 'jpg', 'jpeg', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'hwp', 'hwpx', 'txt', 'csv', 'zip']
const DATA_URL_PATTERN = /^data:[\w.+/-]*;base64,[A-Za-z0-9+/=]*$/

/** 저장 형식이 바뀌면 올려서 옛 저장 데이터를 버린다 */
export const DOCUMENT_STATE_VERSION = 1

export interface DocumentVersion {
  version: number
  fileName: string
  dataUrl: string
  note: string
  uploaderName: string
  uploadedAt: string
}

export interface StoredDocument {
  id: string
  title: string
  category: string
  /** 오래된 것부터 */
  versions: DocumentVersion[]
}

export interface DocumentState {
  version: typeof DOCUMENT_STATE_VERSION
  items: StoredDocument[]
}

export type DocumentFailure = { ok: false; status: 400 | 404; message: string }
export type DocumentResult = { ok: true; state: DocumentState } | DocumentFailure

const fail = (status: DocumentFailure['status'], message: string): DocumentFailure => ({ ok: false, status, message })
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const text = (body: unknown, key: string, max: number): string => {
  const value = isRecord(body) ? body[key] : undefined
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

export function createDocumentState(): DocumentState {
  return { version: DOCUMENT_STATE_VERSION, items: [] }
}

function readFile(body: unknown, uploaderName: string, today: string, version: number): DocumentVersion | DocumentFailure {
  const fileName = text(body, 'fileName', 120)
  const dataUrl = isRecord(body) && typeof body['dataUrl'] === 'string' ? body['dataUrl'] : ''
  const extension = fileName.split('.').pop()?.toLowerCase() ?? ''
  if (!ALLOWED_EXTENSIONS.includes(extension)) return fail(400, '올릴 수 없는 파일 형식입니다.')
  // base64는 원본보다 3분의 1쯤 길다
  if (dataUrl.length > (MAX_BYTES * 4) / 3 + 100) return fail(400, '파일은 1MB까지 올릴 수 있습니다.')
  if (!DATA_URL_PATTERN.test(dataUrl)) return fail(400, '파일을 읽을 수 없습니다.')
  return { version, fileName, dataUrl, note: text(body, 'note', 200), uploaderName, uploadedAt: today }
}

export function addDocument(state: DocumentState, body: unknown, uploaderName: string, today: string): DocumentResult {
  const title = text(body, 'title', 100)
  if (title === '') return fail(400, '제목을 입력해 주세요.')
  const first = readFile(body, uploaderName, today, 1)
  if ('ok' in first) return first
  const added: StoredDocument = { id: `doc-${state.items.length + 1}`, title, category: text(body, 'category', 40), versions: [first] }
  return { ok: true, state: { ...state, items: [...state.items, added] } }
}

const replace = (state: DocumentState, next: StoredDocument): DocumentState => ({
  ...state,
  items: state.items.map((item) => (item.id === next.id ? next : item)),
})

export function addVersion(state: DocumentState, id: string, body: unknown, uploaderName: string, today: string): DocumentResult {
  const document = state.items.find((item) => item.id === id)
  if (document === undefined) return fail(404, '문서를 찾을 수 없습니다.')
  const next = readFile(body, uploaderName, today, document.versions.length + 1)
  if ('ok' in next) return next
  return { ok: true, state: replace(state, { ...document, versions: [...document.versions, next] }) }
}

export function editDocument(state: DocumentState, id: string, body: unknown): DocumentResult {
  const document = state.items.find((item) => item.id === id)
  if (document === undefined) return fail(404, '문서를 찾을 수 없습니다.')
  const title = text(body, 'title', 100)
  if (title === '') return fail(400, '제목을 입력해 주세요.')
  return { ok: true, state: replace(state, { ...document, title, category: text(body, 'category', 40) }) }
}

/** 목록. 파일 내용은 싣지 않는다. 최근에 바뀐 문서부터 */
export function listDocuments(state: DocumentState, keyword: string) {
  const needle = keyword.trim().toLowerCase()
  return state.items
    .filter((item) => `${item.title} ${item.category}`.toLowerCase().includes(needle))
    .map(({ id, title, category, versions }) => {
      const latest = versions.at(-1)
      return {
        id,
        title,
        category,
        latestVersion: latest?.version ?? 0,
        fileName: latest?.fileName ?? '',
        updatedAt: latest?.uploadedAt ?? '',
        versions: versions.map(({ version, fileName, note, uploaderName, uploadedAt }) => ({ version, fileName, note, uploaderName, uploadedAt })),
      }
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}
