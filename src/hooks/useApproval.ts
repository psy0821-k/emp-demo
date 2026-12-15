import { useMemo } from 'react'
import { createApprovalApi } from '../approval/approval-api'
import { useApprovalConnection } from '../approval/approval-context'

export const APPROVAL_KEY = ['approval'] as const

/** 결재 API. 연결이 바뀔 때만 다시 만든다 */
export function useApprovalApi() {
  const { client, paths } = useApprovalConnection()
  return useMemo(() => createApprovalApi(client, { paths }), [client, paths])
}
