import { createContext, useContext } from 'react'
import type { PartnerConnection } from './partner-config'

/** 거래처 화면이 쓰는 API 클라이언트와 서버 경로 */
export const PartnerClientContext = createContext<PartnerConnection | null>(null)

export function usePartnerConnection(): PartnerConnection {
  const connection = useContext(PartnerClientContext)
  if (connection === null) throw new Error('거래처 화면은 PartnerClientContext.Provider 안에서 써야 합니다.')
  return connection
}
