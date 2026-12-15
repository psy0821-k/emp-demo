import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import type { QueryParams } from '../types/api-types'
import { getTotalPages, lastPageToMove } from '../utils/page-params'
import { parsePageResponse } from '../utils/page-response'
import { PAGE_SIZE } from '../configs/page-size-config'
import type { PageSizeConfig } from '../configs/page-size-config'
import { usePageParams } from './usePageParams'

export interface PaginationOptions {
  /** 목록마다 다른 이름 (예: ['users']) */
  queryKey: readonly unknown[]
  /** 검색, 필터 조건. page와 size는 훅이 붙인다 */
  query?: QueryParams | undefined
  /** { items, totalCount }를 돌려준다. 응답 형식이 다르면 여기에서 바꾼다 */
  fetchPage: (query: QueryParams, signal: AbortSignal) => Promise<unknown>
  /** 지정하지 않으면 page-size-config.ts의 설정을 쓴다 */
  pageSizes?: PageSizeConfig | undefined
}

/** 페이지 번호 방식의 목록 요청. 현재 페이지와 개수는 URL에 둔다 */
export function usePagination<TItem>({ queryKey, query, fetchPage, pageSizes = PAGE_SIZE }: PaginationOptions) {
  const { page, size, setPage, setSize, correctPage } = usePageParams(pageSizes)
  const request: QueryParams = { ...query, page, size }

  const result = useQuery({
    queryKey: [...queryKey, 'page', request],
    queryFn: async ({ signal }) => parsePageResponse<TItem>(await fetchPage(request, signal)),
    // 다음 페이지를 받는 동안 이전 목록을 남겨 화면이 비지 않게 한다
    placeholderData: keepPreviousData,
  })
  const { data, isSuccess, isPlaceholderData, fetchStatus } = result
  const totalPages = data === undefined ? undefined : getTotalPages(data.totalCount, size)
  const lastPage = lastPageToMove({
    page,
    totalPages,
    isFresh: isSuccess && !isPlaceholderData && fetchStatus === 'idle',
  })

  useEffect(() => {
    if (lastPage !== undefined) correctPage(lastPage)
  }, [correctPage, lastPage])

  return {
    items: data?.items ?? [],
    totalCount: data?.totalCount,
    totalPages,
    page,
    size,
    sizeOptions: pageSizes.options,
    setPage,
    setSize,
    /** 처음 받는 중 */
    isPending: result.isPending,
    isFetching: result.isFetching,
    /** 보이는 목록이 이전 조건의 것이다 */
    isPrevious: isPlaceholderData,
    isError: result.isError,
    error: result.error,
    retry: () => void result.refetch(),
  }
}
