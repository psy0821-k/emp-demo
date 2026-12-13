import { createContext, useContext } from 'react'
import type { AdminAccountConnection } from './admin-account-config'

/** 관리자 계정 화면이 쓰는 API 클라이언트와 서버 경로 */
export const AdminAccountClientContext = createContext<AdminAccountConnection | null>(null)

export function useAdminAccountConnection(): AdminAccountConnection {
  const connection = useContext(AdminAccountClientContext)
  if (connection === null) throw new Error('관리자 계정 화면은 AdminAccountClientContext.Provider 안에서 써야 합니다.')
  return connection
}
