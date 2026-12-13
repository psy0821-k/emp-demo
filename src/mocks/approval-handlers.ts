import { http, HttpResponse } from 'msw'
import { createApproval, decideApproval, findApproval, listApprovals, withdrawApproval } from './approval-logic'
import { loadApprovalState, loadPeople, replyApproval } from './approval-store'
import { API_BASE_URL } from './mock-config'
import { errorReply, unauthorizedReply } from './mock-handler-utils'

const BASE = `${API_BASE_URL}/approvals`

const readJson = (request: Request): Promise<unknown> => request.json().catch(() => undefined)

function todayText(now: Date = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export const approvalHandlers = [
  http.get(`${API_BASE_URL}/approvers`, async () => {
    const { me, users } = await loadPeople()
    if (me === undefined) return unauthorizedReply()
    return HttpResponse.json(users.filter((user) => user.id !== me.id && user.locked !== true).map(({ id, name }) => ({ id, name })))
  }),
  http.get(BASE, async ({ request }) => {
    const { me } = await loadPeople()
    if (me === undefined) return unauthorizedReply()
    const box = new URL(request.url).searchParams.get('box') === 'mine' ? 'mine' : 'todo'
    return HttpResponse.json(listApprovals(loadApprovalState(), me.id, box))
  }),
  http.get(`${BASE}/:id`, async ({ params }) => {
    const { me } = await loadPeople()
    if (me === undefined) return unauthorizedReply()
    const found = findApproval(loadApprovalState(), String(params['id']), me.id)
    return found === undefined ? errorReply(404, '결재 문서를 찾을 수 없습니다.') : HttpResponse.json(found)
  }),
  http.post(BASE, async ({ request }) => {
    const body = await readJson(request)
    const { me, users } = await loadPeople()
    if (me === undefined) return unauthorizedReply()
    return replyApproval(createApproval(loadApprovalState(), users, me.id, body, todayText()))
  }),
  http.post(`${BASE}/:id/decision`, async ({ params, request }) => {
    const body = await readJson(request)
    const { me } = await loadPeople()
    if (me === undefined) return unauthorizedReply()
    return replyApproval(decideApproval(loadApprovalState(), String(params['id']), me.id, body, todayText()))
  }),
  http.post(`${BASE}/:id/withdraw`, async ({ params }) => {
    const { me } = await loadPeople()
    if (me === undefined) return unauthorizedReply()
    return replyApproval(withdrawApproval(loadApprovalState(), String(params['id']), me.id))
  }),
]
