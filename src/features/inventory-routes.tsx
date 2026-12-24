import { INVENTORY_ROUTES } from '../configs/inventory-config'
import { useCanEdit } from '../hooks/usePermission'
import { lazyPage } from './lazy-page'

const ReorderPage = lazyPage(() => import('../pages/InventoryReorder'), 'ReorderPage')
const WarehousePage = lazyPage(() => import('../pages/InventoryWarehouse'), 'WarehousePage')

/** 창고 등록, 폐지 버튼은 창고 권한 페이지의 수정 권한이 있을 때만 보인다(서버가 최종으로 검증한다) */
export function WarehouseRoute() {
  return <WarehousePage canEdit={useCanEdit(INVENTORY_ROUTES.warehouses)} />
}

/** 발주 제안의 승인 버튼은 발주 화면의 등록 권한이 있을 때만 보인다(서버가 최종으로 검증한다) */
export function ReorderRoute() {
  return <ReorderPage canApprove={useCanEdit(INVENTORY_ROUTES.orders, 'create')} />
}
