import { EXPENSE_CATEGORIES } from '../configs/approval-config'
import type { Approval, ApprovalValues } from '../types/approval-types'

export const EMPTY_APPROVAL: ApprovalValues = {
  form: 'general',
  title: '',
  content: '',
  approverIds: ['', '', ''],
  leaveType: 'annual',
  startDate: '',
  endDate: '',
  usedAt: '',
  amount: '',
  category: '',
  receipt: null,
}

export type ApprovalErrorKey = 'errTitle' | 'errContent' | 'errPeriod' | 'errExpense' | 'errApprover'

/** 종료일을 비우면 시작일 하루짜리 휴가다 */
const endDateOf = ({ startDate, endDate }: ApprovalValues) => endDate || startDate

function isPeriodValid(values: ApprovalValues): boolean {
  const { leaveType, startDate } = values
  const endDate = endDateOf(values)
  if (startDate === '' || endDate < startDate) return false
  return leaveType !== 'half' || startDate === endDate
}

const isCategory = (value: string) => EXPENSE_CATEGORIES.some((category) => category === value)

/** 작성 입력 검사. 입력 편의일 뿐이며 서버가 최종으로 검증한다. 문제가 없으면 undefined */
export function findApprovalError(values: ApprovalValues): ApprovalErrorKey | undefined {
  if (values.title.trim() === '') return 'errTitle'
  if (values.content.trim() === '') return 'errContent'
  if (values.form === 'leave' && !isPeriodValid(values)) return 'errPeriod'
  const isExpenseValid = values.usedAt !== '' && /^[1-9]\d{0,11}$/.test(values.amount) && isCategory(values.category)
  if (values.form === 'expense' && !isExpenseValid) return 'errExpense'
  const chosen = values.approverIds.filter((id) => id !== '')
  return values.approverIds[0] === '' || new Set(chosen).size !== chosen.length ? 'errApprover' : undefined
}

/** 결재 요청 본문. 고른 양식의 항목만 담는다 */
export function toApprovalBody(values: ApprovalValues) {
  return {
    form: values.form,
    title: values.title.trim(),
    content: values.content.trim(),
    approverIds: values.approverIds.filter((id) => id !== ''),
    ...(values.form === 'leave' ? { leave: { type: values.leaveType, startDate: values.startDate, endDate: endDateOf(values) } } : {}),
    ...(values.form === 'expense'
      ? {
          expense: {
            usedAt: values.usedAt,
            amount: Number(values.amount),
            category: values.category,
            ...(values.receipt === null ? {} : { receipt: values.receipt }),
          },
        }
      : {}),
  }
}

/** 반려, 회수한 문서를 복사해 다시 쓸 때의 처음 값 */
export function toApprovalValues(approval: Approval): ApprovalValues {
  const ids = approval.steps.map((step) => step.approverId)
  return {
    ...EMPTY_APPROVAL,
    form: approval.form,
    title: approval.title,
    content: approval.content,
    approverIds: [ids[0] ?? '', ids[1] ?? '', ids[2] ?? ''],
    ...(approval.leave === null
      ? {}
      : { leaveType: approval.leave.type, startDate: approval.leave.startDate, endDate: approval.leave.endDate }),
    ...(approval.expense === null
      ? {}
      : {
          usedAt: approval.expense.usedAt,
          amount: String(approval.expense.amount),
          category: isCategory(approval.expense.category) ? approval.expense.category : '',
          receipt: approval.expense.receipt ?? null,
        }),
  }
}
