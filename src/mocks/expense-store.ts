import { HttpResponse } from 'msw'
import { loadApprovalState } from './approval-store'
import { createExpenseState, EXPENSE_STATE_VERSION } from './expense-logic'
import type { ApprovedExpense, ExpenseResult, ExpenseState } from './expense-logic'
import { errorReply } from './mock-reply'

const STORAGE_KEY = 'emp-mock-expense'

function isState(raw: unknown): raw is ExpenseState {
  if (typeof raw !== 'object' || raw === null) return false
  const state = raw as Partial<ExpenseState>
  return state.version === EXPENSE_STATE_VERSION && typeof state.payments === 'object' && typeof state.budgets === 'object'
}

/** 저장된 지급과 예산. 없거나 깨졌으면 빈 상태로 시작한다 */
export function loadExpenseState(): ExpenseState {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (isState(raw)) return raw
  } catch {
    // 읽지 못하면 빈 상태를 쓴다
  }
  return createExpenseState()
}

/** 성공하면 저장하고 빈 응답을, 실패하면 상태 코드와 문구로 답한다 */
export function replyExpense(result: ExpenseResult) {
  if (!result.ok) return errorReply(result.status, result.message)
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(result.state))
  return new HttpResponse(null, { status: 204 })
}

/** 결재에서 최종 승인된 지출 */
export function approvedExpenses(): ApprovedExpense[] {
  return loadApprovalState().docs.flatMap((doc) =>
    doc.status === 'approved' && doc.expense !== null
      ? [
          {
            docId: doc.id,
            number: doc.number,
            title: doc.title,
            requesterId: doc.requesterId,
            requesterName: doc.requesterName,
            ...doc.expense,
          },
        ]
      : [],
  )
}
