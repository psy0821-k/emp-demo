import { http, HttpResponse } from 'msw'
import { currentUser } from './auth-logic'
import { addDocument, addVersion, createDocumentState, DOCUMENT_STATE_VERSION, editDocument, listDocuments } from './document-logic'
import type { DocumentResult, DocumentState } from './document-logic'
import { API_BASE_URL } from './mock-config'
import { errorReply, mockStore, unauthorizedReply } from './mock-handler-utils'

const BASE = `${API_BASE_URL}/documents`
const STORAGE_KEY = 'emp-mock-document'

const readJson = (request: Request): Promise<unknown> => request.json().catch(() => undefined)
const today = () => new Date().toLocaleDateString('sv-SE')
const me = async () => currentUser(await mockStore.load(), Date.now())

export function loadDocuments(): DocumentState {
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<DocumentState> | null
    if (raw?.version === DOCUMENT_STATE_VERSION && Array.isArray(raw.items)) return raw as DocumentState
  } catch {
    // 읽지 못하면 빈 상태를 쓴다
  }
  return createDocumentState()
}

function reply(result: DocumentResult) {
  if (!result.ok) return errorReply(result.status, result.message)
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(result.state))
  } catch {
    // 파일이 쌓이면 브라우저 저장 공간이 찰 수 있다
    return errorReply(400, '브라우저 저장 공간이 부족합니다.')
  }
  return new HttpResponse(null, { status: 204 })
}

export const documentHandlers = [
  http.get(BASE, async ({ request }) => {
    if ((await me()) === undefined) return unauthorizedReply()
    const items = listDocuments(loadDocuments(), new URL(request.url).searchParams.get('q') ?? '')
    return HttpResponse.json({ items, totalCount: items.length })
  }),
  http.get(`${BASE}/:id/versions/:version`, async ({ params }) => {
    if ((await me()) === undefined) return unauthorizedReply()
    const found = loadDocuments()
      .items.find((item) => item.id === params['id'])
      ?.versions.find((version) => String(version.version) === params['version'])
    return found === undefined
      ? errorReply(404, '파일을 찾을 수 없습니다.')
      : HttpResponse.json({ fileName: found.fileName, dataUrl: found.dataUrl })
  }),
  http.post(BASE, async ({ request }) => {
    const body = await readJson(request)
    const user = await me()
    return user === undefined ? unauthorizedReply() : reply(addDocument(loadDocuments(), body, user.name, today()))
  }),
  http.post(`${BASE}/:id/versions`, async ({ request, params }) => {
    const body = await readJson(request)
    const user = await me()
    return user === undefined ? unauthorizedReply() : reply(addVersion(loadDocuments(), String(params['id']), body, user.name, today()))
  }),
  http.put(`${BASE}/:id`, async ({ request, params }) => {
    const body = await readJson(request)
    return reply(editDocument(loadDocuments(), String(params['id']), body))
  }),
]
