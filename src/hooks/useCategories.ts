import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { createCategoryApi } from '../item/category-api'
import { DEFAULT_CATEGORIES_PATH } from '../item/item-config'
import { useItemConnection } from '../item/item-context'
import { ITEMS_KEY } from './useItems'

/** 분류 관리 화면의 목록 키. 품목 키 아래라 `ITEMS_KEY`를 무효화하면 함께 다시 받는다(선택 상자의 분류도 최신이 된다) */
export const CATEGORY_TREE_KEY = [...ITEMS_KEY, 'category-tree'] as const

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
