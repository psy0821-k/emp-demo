import { createContext, useContext } from 'react'
import type { SupplyConnection } from './supply-config'

/** 부서 공급 화면이 쓰는 API 클라이언트 */
export const SupplyClientContext = createContext<SupplyConnection | null>(null)

export function useSupplyConnection(): SupplyConnection {
  const connection = useContext(SupplyClientContext)
  if (connection === null) throw new Error('부서 공급 화면은 SupplyClientContext.Provider 안에서 써야 합니다.')
  return connection
}
