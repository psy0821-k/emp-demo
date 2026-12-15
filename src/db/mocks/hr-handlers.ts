import { departmentListHandlers } from './hr-department-list-handlers'
import { departmentWriteHandlers } from './hr-department-write-handlers'
import { positionListHandlers } from './hr-position-list-handlers'
import { employeeListHandlers } from './hr-employee-list-handlers'
import { employeeHandlers } from './hr-employee-handlers'
import { hrDashboardHandlers } from './hr-dashboard-handlers'

/** 조직, 직원의 목 서버. 실제 서버로 바꿀 때는 이 파일과 handlers.ts의 연결(슬롯으로 들어간 두 줄)을 지운다 */
export const hrHandlers = [
  ...departmentListHandlers,
  ...departmentWriteHandlers,
  ...positionListHandlers,
  ...employeeListHandlers,
  ...employeeHandlers,
  ...hrDashboardHandlers,
]
