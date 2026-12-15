import { stockHandlers } from './inv-stock-handlers'
import { receiveHandlers } from './inv-receive-handlers'
import { orderHandlers } from './inv-order-handlers'
import { reorderHandlers } from './inv-reorder-handlers'
import { releaseHandlers } from './inv-release-handlers'
import { transferHandlers } from './inv-transfer-handlers'
import { countHandlers } from './inv-count-handlers'
import { safetyHandlers } from './inv-safety-handlers'
import { movementHandlers } from './inv-movement-handlers'
import { warehouseHandlers } from './inv-warehouse-handlers'

/** 재고의 목 서버. 실제 서버로 바꿀 때는 이 파일과 handlers.ts의 연결(슬롯으로 들어간 두 줄)을 지운다 */
export const invHandlers = [
  ...stockHandlers,
  ...receiveHandlers,
  ...orderHandlers,
  ...reorderHandlers,
  ...releaseHandlers,
  ...transferHandlers,
  ...countHandlers,
  ...safetyHandlers,
  ...movementHandlers,
  ...warehouseHandlers,
]
