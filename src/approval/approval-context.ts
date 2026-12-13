import { createContext, useContext } from 'react'
import type { ApprovalConnection } from './approval-config'

/** 결재 화면이 쓰는 API 클라이언트와 서버 경로 */
export const ApprovalClientContext = createContext<ApprovalConnection | null>(null)

export function useApprovalConnection(): ApprovalConnection {
  const connection = useContext(ApprovalClientContext)
  if (connection === null) throw new Error('결재 화면은 ApprovalClientContext.Provider 안에서 써야 합니다.')
  return connection
}
