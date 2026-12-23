import type { ApprovalDoc } from './approval-logic'
import { approvedLeaves, loadAttendanceState } from './attendance-store'
import { createHrStore } from './hr-store'
import { findShortages } from './shift-coverage'
import type { MockUser } from './mock-state'

/** 재직 중인 직원 목록. 계정에 연결할 직원과 부서를 여기서 찾는다 */
export function activeEmployees() {
  return createHrStore(window.localStorage)
    .load()
    .employees.filter((employee) => employee.status === 'active')
}

/** 휴가 결재의 근무 인원. 신청자 계정에 직원이 연결되지 않았으면 확인하지 못한다 */
export function coverageOf(doc: ApprovalDoc, users: readonly MockUser[]) {
  if (doc.leave === null) return undefined
  const employees = activeEmployees()
  const departmentOf = (user: MockUser | undefined) => employees.find((employee) => employee.id === user?.employeeId)?.departmentId
  const department = departmentOf(users.find((user) => user.id === doc.requesterId))
  if (department === undefined) return { linked: false, shortages: [] }
  const colleagues = users.filter((user) => user.id !== doc.requesterId && departmentOf(user) === department).map((user) => user.id)
  const requested = { userId: doc.requesterId, ...doc.leave }
  return { linked: true, shortages: findShortages(loadAttendanceState(), requested, colleagues, approvedLeaves()) }
}
