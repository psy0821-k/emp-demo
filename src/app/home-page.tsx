import { httpClient } from '../api/http-client-instance'
import { HrDashboardPage } from '../dashboard/hr-dashboard-page'
import { DashboardCards } from '../home-cards/dashboard-cards'
import { useCanSee } from './features/use-can-see'

/** 홈 화면: 담은 기능의 할 일 카드. 볼 권한이 없는 카드는 숨긴다 */
export function HomePage() {
  const canSee = useCanSee()
  return (
    <>
      <DashboardCards client={httpClient} canSee={canSee} />
      <HrDashboardPage />
    </>
  )
}
