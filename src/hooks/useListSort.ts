import { useSearchParams } from 'react-router'
import { readSort } from '../list-sort/sort-params'
import type { SortState } from '../list-sort/sort-params'

import { DIR_KEY, PAGE_KEY, SORT_KEY } from '../configs/search-param-keys'
/** 목록의 정렬 상태. 주소에 담기며 바꾸면 1페이지로 돌아간다. 허용하지 않은 열은 정렬 없음으로 본다 */
export function useListSort(allowedKeys: readonly string[]) {
  const [params, setParams] = useSearchParams()
  const sort = readSort(params, allowedKeys)

  const setSort = (next: SortState | undefined) => {
    setParams((current) => {
      const query = new URLSearchParams(current)
      query.delete(PAGE_KEY)
      if (next === undefined) {
        query.delete(SORT_KEY)
        query.delete(DIR_KEY)
      } else {
        query.set(SORT_KEY, next.sort)
        query.set(DIR_KEY, next.dir)
      }
      return query
    })
  }

  return { sort, setSort }
}
