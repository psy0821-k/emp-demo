import { HttpResponse } from 'msw'
import type { ApprovalDoc } from './approval-logic'
import { loadApprovalState } from './approval-store'
import { ATTENDANCE_STATE_VERSION, createAttendanceState } from './attendance-logic'
import type { AttendanceResult, AttendanceState, LeaveRequest } from './attendance-logic'
import { cachedHolidays } from './holidays'
import { errorReply } from './mock-reply'

const STORAGE_KEY = 'emp-mock-attendance'

function isState(raw: unknown): raw is AttendanceState {
  if (typeof raw !== 'object' || raw === null) return false
  const state = raw as Partial<AttendanceState>
  return (
    state.version === ATTENDANCE_STATE_VERSION &&
    Array.isArray(state.records) &&
    typeof state.settings === 'object' &&
    typeof state.schedule === 'object'
  )
}

/** 저장된 근태 데이터와 받아 둔 공휴일 */
export function loadAttendanceState(): AttendanceState {
  return { ...loadSavedState(), holidays: cachedHolidays() }
}

/** 없거나 깨졌으면 빈 상태로 시작한다 */
function loadSavedState(): AttendanceState {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (isState(raw)) return raw
  } catch {
    // 읽지 못하면 빈 상태를 쓴다
  }
  return createAttendanceState()
}

/** 성공하면 저장하고 빈 응답을, 실패하면 상태 코드와 문구로 답한다 */
export function replyAttendance(result: AttendanceResult) {
  if (!result.ok) return errorReply(result.status, result.message)
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(result.state))
  return new HttpResponse(null, { status: 204 })
}

/** 승인됐거나 결재를 기다리는 휴가. 잔여 일수를 따질 때 쓴다 */
export function activeLeaves(docs: readonly ApprovalDoc[]): LeaveRequest[] {
  return docs.flatMap((doc) =>
    (doc.status === 'approved' || doc.status === 'pending') && doc.leave !== null ? [{ userId: doc.requesterId, ...doc.leave }] : [],
  )
}

/** 결재에서 최종 승인된 휴가 */
export function approvedLeaves(): LeaveRequest[] {
  return loadApprovalState().docs.flatMap((doc) =>
    doc.status === 'approved' && doc.leave !== null ? [{ userId: doc.requesterId, ...doc.leave }] : [],
  )
}
