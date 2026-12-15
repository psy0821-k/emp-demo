import { MAINTENANCE_ROUTES } from '../../configs/maintenance-config'
import type { AppFeature } from '../app-feature'
import { MaintenanceProvider } from '../../contexts/MaintenanceContext/provider'
import { CheckRoute, RepairRoute } from './maintenance-routes'
/** 유지보수 화면. 권한 모듈과 함께면 두 주소를 권한 페이지로 등록해야 열린다 */
export const maintenanceFeature: AppFeature = {
  name: '유지보수',
  Provider: MaintenanceProvider,
  routes: [
    { path: MAINTENANCE_ROUTES.requests, element: <RepairRoute /> },
    { path: MAINTENANCE_ROUTES.checks, element: <CheckRoute /> },
  ],
  menu: [
    { path: MAINTENANCE_ROUTES.requests, label: '고장 접수' },
    { path: MAINTENANCE_ROUTES.checks, label: '정기 점검' },
  ],
}
