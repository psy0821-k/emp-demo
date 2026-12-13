import { createContext, useContext } from 'react'
import type { EmployeeConnection } from './employee-config'

/** 직원 화면이 쓰는 API 클라이언트와 서버 경로 */
export const EmployeeClientContext = createContext<EmployeeConnection | null>(null)

export function useEmployeeConnection(): EmployeeConnection {
  const connection = useContext(EmployeeClientContext)
  if (connection === null) throw new Error('직원 화면은 EmployeeClientContext.Provider 안에서 써야 합니다.')
  return connection
}
