import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { createCategoryApi } from '../services/category-api'
import { DEFAULT_CATEGORIES_PATH } from '../configs/item-config'
import { useItemConnection } from '../contexts/ItemContext'
import { CATEGORY_TREE_KEY } from '../configs/query-keys'

/** 분류 API. 연결이 바뀔 때만 다시 만든다 */
export function useCategoryApi() {
  const { client, categoriesPath = DEFAULT_CATEGORIES_PATH } = useItemConnection()
  return useMemo(() => createCategoryApi(client, categoriesPath), [client, categoriesPath])
}

/** 전체 분류. 화면을 열 때마다 최신을 받는다 */
export function useCategories() {
  const api = useCategoryApi()
  return useQuery({ queryKey: CATEGORY_TREE_KEY, queryFn: ({ signal }) => api.list(signal), staleTime: 0 })
}
