import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { createDepartmentApi } from '../services/department-api'
import { useDepartmentConnection } from '../contexts/DepartmentContext'
import { DEPARTMENTS_KEY } from '../configs/query-keys'

/** 부서 API. 연결이 바뀔 때만 다시 만든다 */
export function useDepartmentApi() {
  const { client, basePath } = useDepartmentConnection()
  return useMemo(() => createDepartmentApi(client, { basePath }), [client, basePath])
}

/** 전체 부서. 화면을 열 때마다 최신을 받는다 */
export function useDepartments() {
  const api = useDepartmentApi()
  return useQuery({ queryKey: DEPARTMENTS_KEY, queryFn: ({ signal }) => api.list(signal), staleTime: 0 })
}
