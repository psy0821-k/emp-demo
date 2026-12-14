import { httpClient } from '../api/http-client-instance'
import { HrDashboardPage } from '../dashboard/hr-dashboard-page'
import { DashboardCards } from '../home-cards/dashboard-cards'
import { useCanSee } from './features/use-can-see'

/** 홈 화면: 담은 기능의 할 일 카드. 볼 권한이 없는 카드와 현황은 숨긴다 */
export function HomePage() {
  const canSee = useCanSee()
  return (
    <>
      <DashboardCards client={httpClient} canSee={canSee} />
      {/* 인사 현황은 직원 조회 권한이 있어야 서버가 내려준다 */}
      {canSee('/employees') && <HrDashboardPage />}
    </>
  )
}
