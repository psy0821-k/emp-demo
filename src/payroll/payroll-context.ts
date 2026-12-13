import { createContext, useContext } from 'react'
import type { PayrollConnection } from './payroll-config'

/** 급여 화면이 쓰는 API 클라이언트와 서버 경로 */
export const PayrollClientContext = createContext<PayrollConnection | null>(null)

export function usePayrollConnection(): PayrollConnection {
  const connection = useContext(PayrollClientContext)
  if (connection === null) throw new Error('급여 화면은 PayrollClientContext.Provider 안에서 써야 합니다.')
  return connection
}
