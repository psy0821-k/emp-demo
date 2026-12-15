import { useHrDashboard } from '../../dashboard/use-hr-dashboard'
import { StatCard } from '../../widgets/stat-card'
import { TrendBadge } from '../../widgets/trend-badge'
import { CardGrid } from '../../widgets/card-grid'
import { BarChart } from '../../charts/bar-chart'
import { LineChart } from '../../charts/line-chart'
import { ChartDataTable } from '../../charts/chart-data-table'
import type { HrDashboard } from '../../dashboard/hr-dashboard-types'

/** 부서별 막대 차트 데이터 */
function departmentData(data: HrDashboard) {
  const rows = data.headcountByDepartment ?? []
  return { categories: rows.map((row) => row.name), series: [{ name: '재직 인원', values: rows.map((row) => row.count) }] }
}

/** 입사·퇴사 추이 선 차트 데이터 */
function trendData(data: HrDashboard) {
  return {
    categories: data.trend.labels,
    series: [
      { name: '입사', values: data.trend.joined },
      { name: '퇴사', values: data.trend.left },
    ],
  }
}

/**
 * 인사 현황 대시보드(홈). 서버가 집계한 값(GET /dashboard/hr)을 카드와 차트로 보인다.
 * 불러오는 중에는 뼈대, 실패하면 오류와 다시 시도를 보이며 홈 전체가 막히지 않는다. 값이 이상하면 0으로 바꾸지 않고 오류로 다룬다.
 */
export function HrDashboardPage() {
  const query = useHrDashboard()
  const data = query.data
  const status = query.isPending ? 'loading' : query.isError ? 'error' : 'ready'
  const retry = () => void query.refetch()

  return (
    <section aria-labelledby="hr-dashboard-title">
      <h1 id="hr-dashboard-title">대시보드</h1>
      <CardGrid>
        <StatCard title={'재직 인원'} value={data?.headcount} unit="명" status={status} onRetry={retry}></StatCard>
        <StatCard title={`${data?.period.current ?? '올해'} 입사`} value={data?.joined.current} unit="명" status={status} onRetry={retry}>
          {data !== undefined && <TrendBadge current={data.joined.current} previous={data.joined.previous} goodDirection="up" />}
        </StatCard>
        <StatCard title={`${data?.period.current ?? '올해'} 퇴사`} value={data?.left.current} unit="명" status={status} onRetry={retry}>
          {data !== undefined && <TrendBadge current={data.left.current} previous={data.left.previous} goodDirection="down" />}
        </StatCard>
        <StatCard title={'사용 중인 부서'} value={data?.activeDepartments} unit="개" status={status} onRetry={retry}></StatCard>
      </CardGrid>
      {status === 'loading' && <p role="status">불러오는 중입니다.</p>}
      {data !== undefined && (
        <div className="emp-chart-grid">
          <section aria-labelledby="hr-dashboard-by-department" className="emp-panel">
            <h2 id="hr-dashboard-by-department">부서별 재직 인원</h2>
            <BarChart label="부서별 재직 인원" data={departmentData(data)} />
            <ChartDataTable caption="부서별 재직 인원" data={departmentData(data)} />
          </section>
          <section aria-labelledby="hr-dashboard-trend" className="emp-panel">
            <h2 id="hr-dashboard-trend">입사·퇴사 추이</h2>
            <LineChart label="입사·퇴사 추이" data={trendData(data)} />
            <ChartDataTable caption="입사·퇴사 추이" data={trendData(data)} />
          </section>
        </div>
      )}
    </section>
  )
}
