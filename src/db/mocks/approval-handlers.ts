import { http, HttpResponse } from 'msw'
import { createApproval, decideApproval, findApproval, listApprovals, withdrawApproval } from './approval-logic'
import type { ApprovalDoc } from './approval-logic'
import { loadApprovalState, loadPeople, replyApproval } from './approval-store'
import { isLeaveOverdrawn, isLeaveOverlapped } from './attendance-logic'
import type { LeaveRequest } from './attendance-logic'
import { activeLeaves, loadAttendanceState } from './attendance-store'
import { ensureHolidays } from './holidays'
import { API_BASE_URL } from './mock-config'
import { errorReply, unauthorizedReply } from './mock-handler-utils'
import { coverageOf } from './shift-coverage-store'
import { readJson } from './mock-values'

const BASE = `${API_BASE_URL}/approvals`

function todayText(now: Date = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

/** 날짜가 겹치거나 잔여 일수가 모자라면 409 응답을, 신청할 수 있으면 undefined를 돌려준다 */
async function rejectLeave(docs: readonly ApprovalDoc[], added: LeaveRequest) {
  const booked = activeLeaves(docs)
  if (isLeaveOverlapped(booked, added)) {
    const message = '이미 휴가를 신청한 날짜가 있습니다.'
    return errorReply(409, message, { startDate: message })
  }
  await ensureHolidays([added.startDate.slice(0, 4), added.endDate.slice(0, 4)])
  return isLeaveOverdrawn(loadAttendanceState(), [...booked, added], added) ? errorReply(409, '남은 연차가 부족합니다.') : undefined
}

export const approvalHandlers = [
  // 목 서버는 브라우저 하나가 사용자 한 명이라 다른 사람의 결재를 알릴 수 없다. 화면은 404를 받으면 연결하지 않는다
  http.post(`${API_BASE_URL}/notifications/ticket`, () => errorReply(404, '실시간 알림은 실제 서버에서 동작합니다.')),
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
    const { me, users } = await loadPeople()
    if (me === undefined) return unauthorizedReply()
    const found = findApproval(loadApprovalState(), String(params['id']), me.id)
    if (found === undefined) return errorReply(404, '결재 문서를 찾을 수 없습니다.')
    // 근무 인원은 결재할 사람에게만 알려 준다
    return HttpResponse.json(found.canDecide ? { ...found, coverage: coverageOf(found, users) } : found)
  }),
  http.post(BASE, async ({ request }) => {
    const body = await readJson(request)
    const { me, users } = await loadPeople()
    if (me === undefined) return unauthorizedReply()
    const state = loadApprovalState()
    const result = createApproval(state, users, me.id, body, todayText())
    const leave = result.ok ? result.state.docs.at(-1)?.leave : undefined
    const rejection = leave ? await rejectLeave(state.docs, { userId: me.id, ...leave }) : undefined
    if (rejection !== undefined) return rejection
    return replyApproval(result)
  }),
  http.post(`${BASE}/:id/decision`, async ({ params, request }) => {
    const body = await readJson(request)
    const { me, users } = await loadPeople()
    if (me === undefined) return unauthorizedReply()
    const state = loadApprovalState()
    const id = String(params['id'])
    const result = decideApproval(state, id, me.id, body, todayText())
    // 근무 인원이 부족해도 승인할 수 있지만 사유를 남긴다
    const step = result.ok ? result.state.docs.find((doc) => doc.id === id)?.steps.find((item) => item.approverId === me.id) : undefined
    const doc = state.docs.find((candidate) => candidate.id === id)
    if (step?.status === 'approved' && step.reason === '' && doc !== undefined && (coverageOf(doc, users)?.shortages.length ?? 0) > 0) {
      const message = '근무 인원이 부족합니다. 승인 사유를 입력해 주세요.'
      return errorReply(400, message, { reason: message })
    }
    return replyApproval(result)
  }),
  http.post(`${BASE}/:id/withdraw`, async ({ params }) => {
    const { me } = await loadPeople()
    if (me === undefined) return unauthorizedReply()
    return replyApproval(withdrawApproval(loadApprovalState(), String(params['id']), me.id))
  }),
]
