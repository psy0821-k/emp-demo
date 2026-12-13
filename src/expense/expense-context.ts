import { createContext, useContext } from 'react'
import type { ExpenseConnection } from './expense-config'

/** 경비 화면이 쓰는 API 클라이언트와 서버 경로 */
export const ExpenseClientContext = createContext<ExpenseConnection | null>(null)

export function useExpenseConnection(): ExpenseConnection {
  const connection = useContext(ExpenseClientContext)
  if (connection === null) throw new Error('경비 화면은 ExpenseClientContext.Provider 안에서 써야 합니다.')
  return connection
}
