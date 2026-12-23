import { http, HttpResponse } from 'msw'
import { createApproval, decideApproval, findApproval, listApprovals, withdrawApproval } from './approval-logic'
import { loadApprovalState, loadPeople, replyApproval } from './approval-store'
import { isLeaveOverdrawn, isLeaveOverlapped } from './attendance-logic'
import { activeLeaves, loadAttendanceState } from './attendance-store'
import { ensureHolidays } from './holidays'
import { API_BASE_URL } from './mock-config'
import { errorReply, unauthorizedReply } from './mock-handler-utils'
import { readJson } from './mock-values'

const BASE = `${API_BASE_URL}/approvals`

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
    const state = loadApprovalState()
    const result = createApproval(state, users, me.id, body, todayText())
    const added = result.ok ? result.state.docs.at(-1) : undefined
    if (result.ok && added?.leave) {
      await ensureHolidays([added.leave.startDate.slice(0, 4), added.leave.endDate.slice(0, 4)])
      const request = { userId: me.id, ...added.leave }
      const overlapMessage = '이미 휴가를 신청한 날짜가 있습니다.'
      if (isLeaveOverlapped(activeLeaves(state.docs), request)) return errorReply(409, overlapMessage, { startDate: overlapMessage })
      if (isLeaveOverdrawn(loadAttendanceState(), activeLeaves(result.state.docs), request))
        return errorReply(409, '남은 연차가 부족합니다.')
    }
    return replyApproval(result)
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
