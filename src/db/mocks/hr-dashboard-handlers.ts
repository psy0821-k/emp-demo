import { http, HttpResponse } from 'msw'
import { buildHrDashboard } from './hr-dashboard-logic'
import { hrStore, hrUrl } from './hr-handler-utils'

/** 인사 현황 집계(GET /dashboard/hr). 실제 서버는 조회 권한을 검사하고 같은 형태로 답해야 한다 */
export const hrDashboardHandlers = [http.get(hrUrl('/dashboard/hr'), () => HttpResponse.json(buildHrDashboard(hrStore.load())))]
