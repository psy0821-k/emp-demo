import { createContext, useContext } from 'react'
import type { InventoryConnection } from './inventory-config'

/** 재고 화면이 쓰는 API 클라이언트와 서버 경로 */
export const InventoryClientContext = createContext<InventoryConnection | null>(null)

export function useInventoryConnection(): InventoryConnection {
  const connection = useContext(InventoryClientContext)
  if (connection === null) throw new Error('재고 화면은 InventoryClientContext.Provider 안에서 써야 합니다.')
  return connection
}
