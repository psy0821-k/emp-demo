import { useQuery } from '@tanstack/react-query'
import { httpClient } from '../api/http-client-instance'
import { fetchHrDashboard } from '../services/hr-dashboard-api'
import { HR_DASHBOARD_KEY } from '../configs/query-keys'

/** 인사 현황 집계. 불러오기에 실패하면 오류 상태가 되고 다시 시도할 수 있다 */
export function useHrDashboard() {
  return useQuery({ queryKey: HR_DASHBOARD_KEY, queryFn: ({ signal }) => fetchHrDashboard(httpClient, signal) })
}
