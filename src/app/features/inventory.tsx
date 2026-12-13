import type { ReactNode } from 'react'
import { httpClient } from '../../api/http-client-instance'
import { INVENTORY_ROUTES } from '../../inventory/inventory-config'
import { InventoryClientContext } from '../../inventory/inventory-context'
import { StockListPage } from '../../inventory/stock-list-page'
import { StockReceivePage } from '../../inventory/stock-receive-page'
import { PurchaseOrderPage } from '../../inventory/purchase-order-page'
import { ReorderPage } from '../../inventory/reorder-page'
import { StockReleasePage } from '../../inventory/stock-release-page'
import { StockTransferPage } from '../../inventory/stock-transfer-page'
import { StockCountPage } from '../../inventory/stock-count-page'
import { SafetyStockPage } from '../../inventory/safety-stock-page'
import { MovementListPage } from '../../inventory/movement-list-page'
import { WarehousePage } from '../../inventory/warehouse-page'
import type { AppFeature } from '../app-feature'
import { useCanEdit } from './use-can-edit'

const connection = { client: httpClient }

function InventoryProvider({ children }: { children: ReactNode }) {
  return <InventoryClientContext.Provider value={connection}>{children}</InventoryClientContext.Provider>
}

/** 창고 등록, 폐지 버튼은 창고 권한 페이지의 수정 권한이 있을 때만 보인다(서버가 최종으로 검증한다) */
function WarehouseRoute() {
  return <WarehousePage canEdit={useCanEdit(INVENTORY_ROUTES.warehouses)} />
}

/** 발주 제안의 승인 버튼은 발주 화면의 등록 권한이 있을 때만 보인다(서버가 최종으로 검증한다) */
function ReorderRoute() {
  return <ReorderPage canApprove={useCanEdit(INVENTORY_ROUTES.orders, 'create')} />
}

/** 재고 화면. 권한 모듈과 함께면 아래 주소를 권한 페이지로 등록해야 열린다 */
export const inventoryFeature: AppFeature = {
  name: '재고',
  Provider: InventoryProvider,
  routes: [
    { path: INVENTORY_ROUTES.stocks, element: <StockListPage /> },
    { path: INVENTORY_ROUTES.receive, element: <StockReceivePage /> },
    { path: INVENTORY_ROUTES.orders, element: <PurchaseOrderPage /> },
    { path: INVENTORY_ROUTES.reorder, element: <ReorderRoute /> },
    { path: INVENTORY_ROUTES.release, element: <StockReleasePage /> },
    { path: INVENTORY_ROUTES.transfer, element: <StockTransferPage /> },
    { path: INVENTORY_ROUTES.count, element: <StockCountPage /> },
    { path: INVENTORY_ROUTES.safety, element: <SafetyStockPage /> },
    { path: INVENTORY_ROUTES.movements, element: <MovementListPage /> },
    { path: INVENTORY_ROUTES.warehouses, element: <WarehouseRoute /> },
  ],
  menu: [
    { path: INVENTORY_ROUTES.stocks, label: '현재고' },
    { path: INVENTORY_ROUTES.receive, label: '입고 등록' },
    { path: INVENTORY_ROUTES.orders, label: '발주' },
    { path: INVENTORY_ROUTES.reorder, label: '발주 제안' },
    { path: INVENTORY_ROUTES.release, label: '출고 등록' },
    { path: INVENTORY_ROUTES.transfer, label: '재고 이동' },
    { path: INVENTORY_ROUTES.count, label: '재고 실사' },
    { path: INVENTORY_ROUTES.safety, label: '안전재고' },
    { path: INVENTORY_ROUTES.movements, label: '입출고 이력' },
    { path: INVENTORY_ROUTES.warehouses, label: '창고' },
  ],
}
