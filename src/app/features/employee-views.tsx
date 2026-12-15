import { EMPLOYEE_ROUTE_PATTERNS } from '../../configs/employee-config'
import { EmployeeDetailPage } from '../../pages/EmployeeDetail'
import { EmployeeListPage } from '../../pages/EmployeeList'
import { useCanEdit } from '../../hooks/useCanEdit'

const LIST_ROUTE = EMPLOYEE_ROUTE_PATTERNS.list

/** 등록 버튼은 목록 권한 페이지의 등록 권한이 있을 때만 보인다(서버가 최종으로 검증한다) */
export function EmployeeListRoute() {
  return <EmployeeListPage canEdit={useCanEdit(LIST_ROUTE, 'create')} />
}

/** 수정, 퇴사 처리 버튼은 목록 권한 페이지의 수정 권한이 있을 때만 보인다 */
export function EmployeeDetailRoute() {
  return <EmployeeDetailPage canEdit={useCanEdit(LIST_ROUTE)} />
}
