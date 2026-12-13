import { createContext, useContext } from 'react'
import type { ContractConnection } from './contract-config'

/** 계약 관리 화면이 쓰는 API 클라이언트 */
export const ContractClientContext = createContext<ContractConnection | null>(null)

export function useContractConnection(): ContractConnection {
  const connection = useContext(ContractClientContext)
  if (connection === null) throw new Error('계약 관리 화면은 ContractClientContext.Provider 안에서 써야 합니다.')
  return connection
}
