import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { createAdminAccountApi } from '../services/admin-account-api'
import { useAdminAccountConnection } from '../contexts/AdminAccountContext'
import { ACCOUNTS_KEY, ROLES_KEY } from '../configs/query-keys'

export const accountsKey = (query: string, page: number) => [...ACCOUNTS_KEY, query, page] as const

/** 계정 API. 연결이 바뀔 때만 다시 만든다 */
export function useAdminAccountApi() {
  const { client, basePath } = useAdminAccountConnection()
  return useMemo(() => createAdminAccountApi(client, { basePath }), [client, basePath])
}

/** 계정 목록 조회. 개인정보라 화면을 떠나면 캐시를 남기지 않는다 */
export function useAccounts(query: string, page: number, size: number) {
  const api = useAdminAccountApi()
  return useQuery({
    queryKey: accountsKey(query, page),
    queryFn: ({ signal }) => api.list(query, page, size, signal),
    gcTime: 0,
  })
}

/** 계정에 연결할 수 있는 직원 목록. 개인정보라 화면을 떠나면 캐시를 남기지 않는다 */
export function useEmployeeOptions() {
  const api = useAdminAccountApi()
  return useQuery({ queryKey: [...ACCOUNTS_KEY, 'employees'], queryFn: ({ signal }) => api.employees(signal), gcTime: 0 })
}

/** 지정할 수 있는 역할 목록 */
export function useRoles() {
  const api = useAdminAccountApi()
  return useQuery({ queryKey: ROLES_KEY, queryFn: ({ signal }) => api.roles(signal) })
}
