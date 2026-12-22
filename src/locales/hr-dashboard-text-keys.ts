export type HrDashboardTextKey =
  | 'title'
  | 'loading'
  | 'headcount'
  | 'joinedIn'
  | 'leftIn'
  | 'thisYear'
  | 'activeDepartments'
  | 'headcountByDepartment'
  | 'joinLeaveTrend'
  | 'joined'
  | 'left'
  | 'personUnit'
  | 'departmentUnit'

export type HrDashboardText = (key: HrDashboardTextKey, values?: { period?: string }) => string
