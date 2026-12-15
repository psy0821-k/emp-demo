import { z } from 'zod'

export const APPROVAL_FORMS = ['general', 'leave', 'expense'] as const
export const LEAVE_TYPES = ['annual', 'half', 'sick'] as const

export type ApprovalForm = (typeof APPROVAL_FORMS)[number]
export type LeaveType = (typeof LEAVE_TYPES)[number]

const receiptSchema = z.object({ name: z.string(), dataUrl: z.string().startsWith('data:') })

export type ApprovalReceipt = z.infer<typeof receiptSchema>

const stepSchema = z.object({
  approverId: z.string(),
  approverName: z.string(),
  status: z.enum(['waiting', 'approved', 'rejected']),
  decidedAt: z.string().nullable(),
  reason: z.string(),
})

/** 결재 문서. can* 값은 지금 로그인한 사람이 할 수 있는 일이며 서버가 정한다 */
export const approvalSchema = z.object({
  id: z.string(),
  number: z.string(),
  form: z.enum(APPROVAL_FORMS),
  title: z.string(),
  content: z.string(),
  leave: z.object({ type: z.enum(LEAVE_TYPES), startDate: z.string(), endDate: z.string() }).nullable(),
  expense: z.object({ usedAt: z.string(), amount: z.number(), category: z.string(), receipt: receiptSchema.optional() }).nullable(),
  requesterName: z.string(),
  createdAt: z.string(),
  status: z.enum(['pending', 'approved', 'rejected', 'withdrawn']),
  steps: z.array(stepSchema),
  canDecide: z.boolean(),
  canWithdraw: z.boolean(),
  canCopy: z.boolean(),
})
export const approvalPageSchema = z.object({ items: z.array(approvalSchema), totalCount: z.number().int().nonnegative() })
export const approverListSchema = z.array(z.object({ id: z.string(), name: z.string() }))

export type Approval = z.infer<typeof approvalSchema>
export type ApprovalBox = 'todo' | 'mine'

/** 작성 폼의 값. 모두 글자로 받고 검사한 뒤 요청 본문으로 바꾼다 */
export interface ApprovalValues {
  form: ApprovalForm
  title: string
  content: string
  approverIds: [string, string, string]
  leaveType: LeaveType
  startDate: string
  endDate: string
  usedAt: string
  amount: string
  category: string
  receipt: ApprovalReceipt | null
}
