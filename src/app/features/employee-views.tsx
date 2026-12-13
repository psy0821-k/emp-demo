import type { ReactNode } from 'react'
import { httpClient } from '../../api/http-client-instance'
import { EMPLOYEE_ROUTE_PATTERNS } from '../../employee/employee-config'
import { EmployeeClientContext } from '../../employee/employee-context'
import { EmployeeDetailPage } from '../../employee/employee-detail-page'
import { EmployeeListPage } from '../../employee/employee-list-page'
import { useCanEdit } from './use-can-edit'

const connection = { client: httpClient }
const LIST_ROUTE = EMPLOYEE_ROUTE_PATTERNS.list

export function EmployeeProvider({ children }: { children: ReactNode }) {
  return <EmployeeClientContext.Provider value={connection}>{children}</EmployeeClientContext.Provider>
}

/** 등록 버튼은 목록 권한 페이지의 등록 권한이 있을 때만 보인다(서버가 최종으로 검증한다) */
export function EmployeeListRoute() {
  return <EmployeeListPage canEdit={useCanEdit(LIST_ROUTE, 'create')} />
}

/** 수정, 퇴사 처리 버튼은 목록 권한 페이지의 수정 권한이 있을 때만 보인다 */
export function EmployeeDetailRoute() {
  return <EmployeeDetailPage canEdit={useCanEdit(LIST_ROUTE)} />
}
