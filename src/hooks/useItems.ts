import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { createItemApi } from '../services/item-api'
import { useItemConnection } from '../contexts/ItemContext'
import { ITEMS_KEY } from '../configs/query-keys'

/** 품목 한 개의 변경 이력 캐시 이름. 단가 등 이력을 남기는 변경이 끝나면 이 이름으로 다시 받는다 */
export const itemHistoryKey = (itemId: string) => [...ITEMS_KEY, 'history', itemId] as const

/** 품목 API. 연결이 바뀔 때만 다시 만든다 */
export function useItemApi() {
  const { client, basePath } = useItemConnection()
  return useMemo(() => createItemApi(client, { basePath }), [client, basePath])
}

/** 품목 한 곳. 화면을 열 때마다 최신을 받는다 */
export function useItem(id: string) {
  const api = useItemApi()
  return useQuery({ queryKey: [...ITEMS_KEY, 'detail', id], queryFn: ({ signal }) => api.get(id, signal), staleTime: 0 })
}
