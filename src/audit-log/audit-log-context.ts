import { createContext, useContext } from 'react'
import type { AuditLogConnection } from './audit-log-config'

/** 감사 로그 화면이 쓰는 API 클라이언트 */
export const AuditLogClientContext = createContext<AuditLogConnection | null>(null)

export function useAuditLogConnection(): AuditLogConnection {
  const connection = useContext(AuditLogClientContext)
  if (connection === null) throw new Error('감사 로그 화면은 AuditLogClientContext.Provider 안에서 써야 합니다.')
  return connection
}
