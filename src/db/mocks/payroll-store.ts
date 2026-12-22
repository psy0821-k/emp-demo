import { HttpResponse } from 'msw'
import { errorReply } from './mock-reply'
import { createPayrollState, PAYROLL_STATE_VERSION, seedPayroll } from './payroll-logic'
import type { PayPerson, PayrollResult, PayrollState } from './payroll-logic'
import { overtimeOf } from './payroll-overtime'

const STORAGE_KEY = 'emp-mock-payroll'

function isState(raw: unknown): raw is PayrollState {
  if (typeof raw !== 'object' || raw === null) return false
  const state = raw as Partial<PayrollState>
  return (
    state.version === PAYROLL_STATE_VERSION &&
    typeof state.rates === 'object' &&
    typeof state.wages === 'object' &&
    typeof state.closed === 'object' &&
    typeof state.isSeeded === 'boolean'
  )
}

/** 저장된 급여 데이터. 없거나 깨졌으면 빈 상태로 시작한다 */
export function loadPayrollState(): PayrollState {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (isState(raw)) return raw
  } catch {
    // 읽지 못하면 빈 상태를 쓴다
  }
  return createPayrollState()
}

/** 저장된 급여 데이터에 시험 연봉과 지난 급여를 한 번 넣어 돌려준다 */
export function loadSeededPayrollState(people: readonly PayPerson[]): PayrollState {
  const loaded = loadPayrollState()
  if (loaded.isSeeded) return loaded
  const seeded = seedPayroll(loaded, people, overtimeOf)
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded))
  return seeded
}

/** 성공하면 저장하고 빈 응답을, 실패하면 상태 코드와 문구로 답한다 */
export function replyPayroll(result: PayrollResult) {
  if (!result.ok) return errorReply(result.status, result.message)
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(result.state))
  return new HttpResponse(null, { status: 204 })
}
