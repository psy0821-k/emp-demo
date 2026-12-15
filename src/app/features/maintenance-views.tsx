import type { ReactNode } from 'react'
import { httpClient } from '../../api/http-client-instance'
import { CheckPage } from '../../pages/MaintenanceCheck'
import { MAINTENANCE_ROUTES } from '../../maintenance/maintenance-config'
import { MaintenanceClientContext } from '../../maintenance/maintenance-context'
import { RepairPage } from '../../pages/MaintenanceRepair'
import { useCanEdit } from '../../hooks/useCanEdit'

const connection = { client: httpClient }

export function MaintenanceProvider({ children }: { children: ReactNode }) {
  return <MaintenanceClientContext.Provider value={connection}>{children}</MaintenanceClientContext.Provider>
}

// 작업 지시, 완료, 점검 관리는 수정 권한이 있을 때만 보인다(서버가 최종으로 검증한다)
export function RepairRoute() {
  return <RepairPage canEdit={useCanEdit(MAINTENANCE_ROUTES.requests)} />
}

export function CheckRoute() {
  return <CheckPage canEdit={useCanEdit(MAINTENANCE_ROUTES.checks)} />
}
