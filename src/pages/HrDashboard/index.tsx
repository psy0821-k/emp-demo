import { useHrDashboard } from '../../hooks/useHrDashboard'
import { TrendBadge } from '../../components/Badge'
import { CardGrid, StatCard } from '../../components/Common'
import { BarChart, LineChart, ChartDataTable } from '../../components/Charts'
import type { HrDashboard } from '../../types/hr-dashboard-types'
import { translateLabel } from '../../i18n/translate-label'
import { hrDashboardText, useHrDashboardText } from '../../locales/hr-dashboard-text'

/** 부서별 막대 차트 데이터 */
function departmentData(data: HrDashboard) {
  const rows = data.headcountByDepartment ?? []
  return {
    categories: rows.map((row) => translateLabel(row.name)),
    series: [{ name: hrDashboardText('headcount'), values: rows.map((row) => row.count) }],
  }
}

/** 입사·퇴사 추이 선 차트 데이터 */
function trendData(data: HrDashboard) {
  return {
    categories: data.trend.labels,
    series: [
      { name: hrDashboardText('joined'), values: data.trend.joined },
      { name: hrDashboardText('left'), values: data.trend.left },
    ],
  }
}

/**
 * 인사 현황 대시보드(홈). 서버가 집계한 값(GET /dashboard/hr)을 카드와 차트로 보인다.
 * 불러오는 중에는 뼈대, 실패하면 오류와 다시 시도를 보이며 홈 전체가 막히지 않는다. 값이 이상하면 0으로 바꾸지 않고 오류로 다룬다.
 */
export function HrDashboardPage() {
  const query = useHrDashboard()
  const text = useHrDashboardText()
  const data = query.data
  const status = query.isPending ? 'loading' : query.isError ? 'error' : 'ready'
  const retry = () => void query.refetch()

  return (
    <section aria-labelledby="hr-dashboard-title">
      <h1 id="hr-dashboard-title">{text('title')}</h1>
      <CardGrid>
        <StatCard title={text('headcount')} value={data?.headcount} unit={text('personUnit')} status={status} onRetry={retry}></StatCard>
        <StatCard
          title={text('joinedIn', { period: translateLabel(data?.period.current ?? text('thisYear')) })}
          value={data?.joined.current}
          unit={text('personUnit')}
          status={status}
          onRetry={retry}
        >
          {data !== undefined && <TrendBadge current={data.joined.current} previous={data.joined.previous} goodDirection="up" />}
        </StatCard>
        <StatCard
          title={text('leftIn', { period: translateLabel(data?.period.current ?? text('thisYear')) })}
          value={data?.left.current}
          unit={text('personUnit')}
          status={status}
          onRetry={retry}
        >
          {data !== undefined && <TrendBadge current={data.left.current} previous={data.left.previous} goodDirection="down" />}
        </StatCard>
        <StatCard
          title={text('activeDepartments')}
          value={data?.activeDepartments}
          unit={text('departmentUnit')}
          status={status}
          onRetry={retry}
        ></StatCard>
      </CardGrid>
      {status === 'loading' && <p role="status">{text('loading')}</p>}
      {data !== undefined && (
        <div className="emp-chart-grid">
          <section aria-labelledby="hr-dashboard-by-department" className="emp-panel">
            <h2 id="hr-dashboard-by-department">{text('headcountByDepartment')}</h2>
            <BarChart label={text('headcountByDepartment')} data={departmentData(data)} />
            <ChartDataTable caption={text('headcountByDepartment')} data={departmentData(data)} />
          </section>
          <section aria-labelledby="hr-dashboard-trend" className="emp-panel">
            <h2 id="hr-dashboard-trend">{text('joinLeaveTrend')}</h2>
            <LineChart label={text('joinLeaveTrend')} data={trendData(data)} />
            <ChartDataTable caption={text('joinLeaveTrend')} data={trendData(data)} />
          </section>
        </div>
      )}
    </section>
  )
}
