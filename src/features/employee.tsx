import { EMPLOYEE_ROUTE_PATTERNS } from '../configs/employee-config'
import type { AppFeature } from './feature-types'
import { EmployeeProvider } from '../contexts/EmployeeContext/provider'
import { EmployeeDetailRoute, EmployeeListRoute } from './employee-routes'
import { lazyPage } from './lazy-page'

const EmployeeCreatePage = lazyPage(() => import('../pages/EmployeeForm'), 'EmployeeCreatePage')
const EmployeeEditPage = lazyPage(() => import('../pages/EmployeeForm'), 'EmployeeEditPage')
const LIST_ROUTE = EMPLOYEE_ROUTE_PATTERNS.list

/**
 * 직원 화면(목록, 등록, 상세, 수정). 권한 모듈과 함께면 권한 페이지에 목록 경로(/employees) 하나만 등록하면 된다:
 * 등록 화면은 등록 권한, 상세는 조회 권한, 수정 화면은 수정 권한을 따른다(pageAliases).
 * 화면 주소는 EMPLOYEE_ROUTE_PATTERNS, 서버 경로는 EmployeeClientContext의 값(departmentsPath, positionsPath)으로 바꾼다.
 */
export const employeeFeature: AppFeature = {
  name: '직원',
  Provider: EmployeeProvider,
  routes: [
    { path: LIST_ROUTE, element: <EmployeeListRoute /> },
    { path: EMPLOYEE_ROUTE_PATTERNS.create, element: <EmployeeCreatePage /> },
    { path: EMPLOYEE_ROUTE_PATTERNS.detail, element: <EmployeeDetailRoute /> },
    { path: EMPLOYEE_ROUTE_PATTERNS.edit, element: <EmployeeEditPage /> },
  ],
  // 등록 주소가 상세 주소(:employeeId)와도 맞으므로 등록을 먼저 둔다
  pageAliases: [
    { path: EMPLOYEE_ROUTE_PATTERNS.create, pageRoute: LIST_ROUTE, action: 'create' },
    { path: EMPLOYEE_ROUTE_PATTERNS.edit, pageRoute: LIST_ROUTE, action: 'update' },
    { path: EMPLOYEE_ROUTE_PATTERNS.detail, pageRoute: LIST_ROUTE, action: 'read' },
  ],
  menu: [{ path: LIST_ROUTE, label: '직원' }],
}
