import { MAINTENANCE_ROUTES } from '../configs/maintenance-config'
import { useCanEdit } from '../hooks/usePermission'
import { lazyPage } from './lazy-page'

const CheckPage = lazyPage(() => import('../pages/MaintenanceCheck'), 'CheckPage')
const RepairPage = lazyPage(() => import('../pages/MaintenanceRepair'), 'RepairPage')

// 작업 지시, 완료, 점검 관리는 수정 권한이 있을 때만 보인다(서버가 최종으로 검증한다)
export function RepairRoute() {
  return <RepairPage canEdit={useCanEdit(MAINTENANCE_ROUTES.requests)} />
}

export function CheckRoute() {
  return <CheckPage canEdit={useCanEdit(MAINTENANCE_ROUTES.checks)} />
}
