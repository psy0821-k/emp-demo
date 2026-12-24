import { createContext, useContext } from 'react'
import type { AccountingConnection } from './types'

/** 회계 화면이 쓰는 API 클라이언트 */
export const AccountingClientContext = createContext<AccountingConnection | null>(null)

export function useAccountingConnection(): AccountingConnection {
  const connection = useContext(AccountingClientContext)
  if (connection === null) throw new Error('회계 화면은 AccountingClientContext.Provider 안에서 써야 합니다.')
  return connection
}
