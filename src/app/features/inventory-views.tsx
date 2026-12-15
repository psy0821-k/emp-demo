import type { ReactNode } from 'react'
import { httpClient } from '../../api/http-client-instance'
import { INVENTORY_ROUTES } from '../../inventory/inventory-config'
import { InventoryClientContext } from '../../inventory/inventory-context'
import { ReorderPage } from '../../pages/InventoryReorder'
import { WarehousePage } from '../../pages/InventoryWarehouse'
import { useCanEdit } from '../../hooks/useCanEdit'

const connection = { client: httpClient }

export function InventoryProvider({ children }: { children: ReactNode }) {
  return <InventoryClientContext.Provider value={connection}>{children}</InventoryClientContext.Provider>
}

/** 창고 등록, 폐지 버튼은 창고 권한 페이지의 수정 권한이 있을 때만 보인다(서버가 최종으로 검증한다) */
export function WarehouseRoute() {
  return <WarehousePage canEdit={useCanEdit(INVENTORY_ROUTES.warehouses)} />
}

/** 발주 제안의 승인 버튼은 발주 화면의 등록 권한이 있을 때만 보인다(서버가 최종으로 검증한다) */
export function ReorderRoute() {
  return <ReorderPage canApprove={useCanEdit(INVENTORY_ROUTES.orders, 'create')} />
}
