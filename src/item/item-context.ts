import { createContext, useContext } from 'react'
import type { ItemConnection } from './item-config'

/** 품목 화면이 쓰는 API 클라이언트와 서버 경로 */
export const ItemClientContext = createContext<ItemConnection | null>(null)

export function useItemConnection(): ItemConnection {
  const connection = useContext(ItemClientContext)
  if (connection === null) throw new Error('품목 화면은 ItemClientContext.Provider 안에서 써야 합니다.')
  return connection
}
