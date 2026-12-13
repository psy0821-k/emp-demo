import { createContext, useContext } from 'react'
import type { DepartmentConnection } from './department-config'

/** 부서 화면이 쓰는 API 클라이언트와 서버 경로 */
export const DepartmentClientContext = createContext<DepartmentConnection | null>(null)

export function useDepartmentConnection(): DepartmentConnection {
  const connection = useContext(DepartmentClientContext)
  if (connection === null) throw new Error('부서 화면은 DepartmentClientContext.Provider 안에서 써야 합니다.')
  return connection
}
