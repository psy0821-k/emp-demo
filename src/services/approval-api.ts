import type { HttpClient } from '../api/types'
import { approvalPath } from '../approval/approval-config'
import type { ApprovalConnection } from '../contexts/ApprovalContext'
import { toApprovalBody } from '../approval/approval-logic'
import { approvalPageSchema, approvalSchema, approverListSchema } from '../approval/approval-types'
import type { ApprovalBox, ApprovalValues } from '../approval/approval-types'

/** 결재. 응답은 검증하고 모양이 다르면 실패한다 */
export function createApprovalApi(client: HttpClient, connection: Pick<ApprovalConnection, 'paths'> = {}) {
  return {
    /** 결재자로 고를 수 있는 사람(본인 제외) */
    async approvers(signal?: AbortSignal) {
      return approverListSchema.parse(await client.get(approvalPath(connection, 'approvers'), { signal }))
    },
    async list(box: ApprovalBox, signal?: AbortSignal) {
      return approvalPageSchema.parse(await client.get(approvalPath(connection, 'approvals'), { query: { box }, signal }))
    },
    async detail(id: string, signal?: AbortSignal) {
      return approvalSchema.parse(await client.get(approvalPath(connection, 'approvals', id), { signal }))
    },
    async create(values: ApprovalValues) {
      await client.post(approvalPath(connection, 'approvals'), toApprovalBody(values))
    },
    async decide(id: string, decision: 'approve' | 'reject', reason: string) {
      await client.post(approvalPath(connection, 'approvals', id, 'decision'), { decision, reason: reason.trim() })
    },
    async withdraw(id: string) {
      await client.post(approvalPath(connection, 'approvals', id, 'withdraw'))
    },
  }
}
