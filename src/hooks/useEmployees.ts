import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { createEmployeeApi } from '../services/employee-api'
import { useEmployeeConnection } from '../contexts/EmployeeContext'
import { EMPLOYEES_KEY } from '../configs/query-keys'

/** 직원 API. 연결이 바뀔 때만 다시 만든다 */
export function useEmployeeApi() {
  const { client, basePath } = useEmployeeConnection()
  return useMemo(() => createEmployeeApi(client, { basePath }), [client, basePath])
}

/** 직원 한 명. 화면을 열 때마다 최신을 받는다 */
export function useEmployee(id: string) {
  const api = useEmployeeApi()
  return useQuery({ queryKey: [...EMPLOYEES_KEY, 'detail', id], queryFn: ({ signal }) => api.get(id, signal), staleTime: 0 })
}
