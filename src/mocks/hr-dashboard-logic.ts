import type { HrState } from './hr-types'

const MAX_DEPARTMENTS = 10
const MAX_YEARS = 10

export interface PeriodCount {
  current: number
  previous: number
}

export interface HrDashboardResponse {
  asOf: string
  period: { current: string; previous: string }
  headcount: number
  joined: PeriodCount
  left: PeriodCount
  activeDepartments: number
  headcountByDepartment: { name: string; count: number }[]
  trend: { labels: string[]; joined: number[]; left: number[] }
}

const pad = (value: number): string => String(value).padStart(2, '0')

/** 이벤트 날짜(YYYY-MM-DD)의 연도. 형식이 다르면 undefined */
const yearOf = (date: string): number | undefined => (/^\d{4}-\d{2}-\d{2}$/.test(date) ? Number(date.slice(0, 4)) : undefined)

/**
 * 인사 현황 집계(목 서버). 올해와 작년을 비교하고 연도별 입사, 퇴사 추이를 만든다.
 * 입사는 입사와 재입사를 합친 수다. 추이는 가장 이른 이벤트의 연도부터 올해까지(최대 10년)이고 이벤트가 없는 연도는 0이다.
 */
export function buildHrDashboard(state: HrState, now: Date = new Date()): HrDashboardResponse {
  const year = now.getFullYear()
  const joinedByYear = new Map<number, number>()
  const leftByYear = new Map<number, number>()
  for (const event of state.history) {
    const eventYear = yearOf(event.date)
    if (eventYear === undefined) continue
    const target = event.type === 'leave' ? leftByYear : joinedByYear
    target.set(eventYear, (target.get(eventYear) ?? 0) + 1)
  }
  const years = [...joinedByYear.keys(), ...leftByYear.keys()]
  const firstYear = Math.max(Math.min(...(years.length === 0 ? [year] : years), year), year - (MAX_YEARS - 1))
  const labels = Array.from({ length: year - firstYear + 1 }, (_, index) => String(firstYear + index))

  const activeDepartments = state.departments.filter((department) => department.active)
  const headcountByDepartment = activeDepartments
    .map((department) => ({
      name: department.name,
      count: state.employees.filter((employee) => employee.status === 'active' && employee.departmentId === department.id).length,
    }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'ko'))
    .slice(0, MAX_DEPARTMENTS)

  return {
    asOf: `${year}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
    period: { current: '올해', previous: '작년' },
    headcount: state.employees.filter((employee) => employee.status === 'active').length,
    joined: { current: joinedByYear.get(year) ?? 0, previous: joinedByYear.get(year - 1) ?? 0 },
    left: { current: leftByYear.get(year) ?? 0, previous: leftByYear.get(year - 1) ?? 0 },
    activeDepartments: activeDepartments.length,
    headcountByDepartment,
    trend: {
      labels,
      joined: labels.map((label) => joinedByYear.get(Number(label)) ?? 0),
      left: labels.map((label) => leftByYear.get(Number(label)) ?? 0),
    },
  }
}
