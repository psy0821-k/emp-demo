import type { AppFeature } from '../app-feature'
import { positionMenu, positionRoutes } from './department-positions'
import { DepartmentProvider } from '../../contexts/DepartmentContext/provider'
import { DepartmentRoute } from './department-views'
import { DEPARTMENTS_ROUTE } from '../../configs/routes'
/**
 * 조직 관리 화면. 권한 모듈과 함께면 권한 페이지에 이 경로(/departments, 직급·직책이 있으면 /positions)를 등록해야 열린다.
 * 서버 경로는 DepartmentClientContext의 값(departmentsPath 등)으로 바꾼다.
 */
export const departmentFeature: AppFeature = {
  name: '조직',
  Provider: DepartmentProvider,
  routes: [{ path: DEPARTMENTS_ROUTE, element: <DepartmentRoute /> }, ...positionRoutes],
  menu: [{ path: DEPARTMENTS_ROUTE, label: '부서' }, ...positionMenu],
}
