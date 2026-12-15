import { httpClient } from '../../api/http-client-instance'
import { HrDashboardPage } from '../HrDashboard'
import { DashboardCards } from '../../components/DashboardCards'

/** 홈 화면: 담은 기능의 할 일 카드. 볼 권한이 없는 카드와 현황은 숨긴다 */
interface HomePageProps {
  /** 이 화면을 볼 수 있는지 판단하는 함수 */
  canSee: (route: string) => boolean
}

export function HomePage({ canSee }: HomePageProps) {
  return (
    <>
      <DashboardCards client={httpClient} canSee={canSee} />
      {/* 인사 현황은 직원 조회 권한이 있어야 서버가 내려준다 */}
      {canSee('/employees') && <HrDashboardPage />}
    </>
  )
}
