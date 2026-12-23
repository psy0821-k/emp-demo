import { z } from 'zod'

export const notificationTicketSchema = z.object({ ticket: z.string().min(1) })

export const approvalNoticeSchema = z.object({
  type: z.enum(['requested', 'approved', 'rejected', 'withdrawn']),
  approvalId: z.string(),
  number: z.string(),
  title: z.string(),
})

export type ApprovalNotice = z.infer<typeof approvalNoticeSchema>
