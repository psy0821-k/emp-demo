import { INVENTORY_ROUTES } from '../configs/inventory-config'
import type { AppFeature } from './feature-types'
import { InventoryProvider } from '../contexts/InventoryContext/provider'
import { ReorderRoute, WarehouseRoute } from './inventory-routes'
import { lazyPage } from './lazy-page'

const StockListPage = lazyPage(() => import('../pages/InventoryStockList'), 'StockListPage')
const StockReceivePage = lazyPage(() => import('../pages/InventoryStockReceive'), 'StockReceivePage')
const PurchaseOrderPage = lazyPage(() => import('../pages/InventoryPurchaseOrder'), 'PurchaseOrderPage')
const StockReleasePage = lazyPage(() => import('../pages/InventoryStockRelease'), 'StockReleasePage')
const StockTransferPage = lazyPage(() => import('../pages/InventoryStockTransfer'), 'StockTransferPage')
const StockCountPage = lazyPage(() => import('../pages/InventoryStockCount'), 'StockCountPage')
const SafetyStockPage = lazyPage(() => import('../pages/InventorySafetyStock'), 'SafetyStockPage')
const MovementListPage = lazyPage(() => import('../pages/InventoryMovementList'), 'MovementListPage')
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
