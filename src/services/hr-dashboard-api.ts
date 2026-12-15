import type { HttpClient } from '../types/api-types'
import { hrDashboardSchema } from '../types/hr-dashboard-types'
import type { HrDashboard } from '../types/hr-dashboard-types'

/** 인사 현황 집계를 불러온다. 서버 경로가 다르면 이 파일만 고친다 */
export async function fetchHrDashboard(client: HttpClient, signal?: AbortSignal): Promise<HrDashboard> {
  return hrDashboardSchema.parse(await client.get('/dashboard/hr', { signal }))
}
