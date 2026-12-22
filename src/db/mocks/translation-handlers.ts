import { http, HttpResponse } from 'msw'
import { TRANSLATION_PAGE_SIZE } from '../../configs/translation-config'
import { currentUser } from './auth-logic'
import { API_BASE_URL } from './mock-config'
import { errorReply, mockStore, unauthorizedReply } from './mock-handler-utils'
import { readJson } from './mock-values'
import { hasDuplicate, readTranslationInput, searchTranslations } from './translation-logic'
import { loadTranslations, saveTranslations } from './translation-store'

const MAX_SIZE = 500
const positive = (value: string | null, fallback: number) => (Number(value) >= 1 ? Math.floor(Number(value)) : fallback)

/**
 * 번역 관리(`GET /translations?kind&q&page&size`, `POST /translations`, `PUT|DELETE /translations/{id}`).
 * 서버에 등록한 이름(부서, 직급 등)의 영어 번역이다. 같은 종류에 같은 한국어 이름이 있으면 409다
 */
export const translationHandlers = [
  http.get(`${API_BASE_URL}/translations`, async ({ request }) => {
    if (currentUser(await mockStore.load(), Date.now()) === undefined) return unauthorizedReply()
    const params = new URL(request.url).searchParams
    const page = positive(params.get('page'), 1)
    const size = Math.min(positive(params.get('size'), TRANSLATION_PAGE_SIZE), MAX_SIZE)
    const rows = searchTranslations(loadTranslations(), params.get('kind') ?? '', params.get('q') ?? '')
    return HttpResponse.json({ items: rows.slice((page - 1) * size, page * size), totalCount: rows.length })
  }),
  http.post(`${API_BASE_URL}/translations`, async ({ request }) => {
    if (currentUser(await mockStore.load(), Date.now()) === undefined) return unauthorizedReply()
    const parsed = readTranslationInput(await readJson(request))
    if (!parsed.ok) return errorReply(400, '입력한 내용을 확인해 주세요.', parsed.fieldErrors)
    const entries = loadTranslations()
    if (hasDuplicate(entries, parsed.input)) return errorReply(409, '이미 번역이 있는 이름입니다.')
    const entry = { id: `tr-${crypto.randomUUID()}`, ...parsed.input }
    saveTranslations([...entries, entry])
    return HttpResponse.json(entry, { status: 201 })
  }),
  http.put(`${API_BASE_URL}/translations/:id`, async ({ params, request }) => {
    if (currentUser(await mockStore.load(), Date.now()) === undefined) return unauthorizedReply()
    const parsed = readTranslationInput(await readJson(request))
    if (!parsed.ok) return errorReply(400, '입력한 내용을 확인해 주세요.', parsed.fieldErrors)
    const entries = loadTranslations()
    const id = String(params['id'])
    if (!entries.some((entry) => entry.id === id)) return errorReply(404, '번역을 찾을 수 없습니다.')
    if (hasDuplicate(entries, parsed.input, id)) return errorReply(409, '이미 번역이 있는 이름입니다.')
    const entry = { id, ...parsed.input }
    saveTranslations(entries.map((current) => (current.id === id ? entry : current)))
    return HttpResponse.json(entry)
  }),
  http.delete(`${API_BASE_URL}/translations/:id`, async ({ params }) => {
    if (currentUser(await mockStore.load(), Date.now()) === undefined) return unauthorizedReply()
    const id = String(params['id'])
    const entries = loadTranslations()
    if (!entries.some((entry) => entry.id === id)) return errorReply(404, '번역을 찾을 수 없습니다.')
    saveTranslations(entries.filter((entry) => entry.id !== id))
    return new HttpResponse(null, { status: 204 })
  }),
]
