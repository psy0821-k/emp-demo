import { createContext, useContext } from 'react'
import type { SearchConnection } from './global-search-config'

/** 통합검색 화면이 쓰는 API 클라이언트 */
export const SearchClientContext = createContext<SearchConnection | null>(null)

export function useSearchConnection(): SearchConnection {
  const connection = useContext(SearchClientContext)
  if (connection === null) throw new Error('통합검색 화면은 SearchClientContext.Provider 안에서 써야 합니다.')
  return connection
}
