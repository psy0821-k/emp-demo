import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useAdminAccountConnection } from '../admin-account/admin-account-context'
import { createLoginHistoryApi } from '../admin-account/login-history-api'

export const historyKey = (id: string, page: number) => ['admin-accounts', 'history', id, page] as const

/** 로그인 이력 조회. IP가 들어 있어 화면을 떠나면 캐시를 남기지 않는다 */
export function useLoginHistory(id: string, page: number, size: number) {
  const { client, basePath } = useAdminAccountConnection()
  const api = useMemo(() => createLoginHistoryApi(client, { basePath }), [client, basePath])
  return useQuery({
    queryKey: historyKey(id, page),
    queryFn: ({ signal }) => api.list(id, page, size, signal),
    gcTime: 0,
  })
}
