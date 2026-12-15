import { z } from 'zod'

export const STORAGE_CONDITIONS = ['ambient', 'cold', 'frozen'] as const
export const MOVEMENT_TYPES = ['receive', 'release', 'transfer', 'adjust'] as const

export type StorageCondition = (typeof STORAGE_CONDITIONS)[number]
export type MovementType = (typeof MOVEMENT_TYPES)[number]

const dateText = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)

export const locationSchema = z.object({
  id: z.string(),
  name: z.string(),
  condition: z.enum(STORAGE_CONDITIONS),
  active: z.boolean(),
})

export const warehouseSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  active: z.boolean(),
  locations: z.array(locationSchema),
})

/** 재고 한 줄: 품목 × 제조번호 × 창고·위치. `itemQuantity`는 그 품목의 전체 재고(안전재고와 비교하는 값)다 */
export const stockSchema = z.object({
  id: z.string(),
  itemId: z.string(),
  itemCode: z.string(),
  itemName: z.string(),
  lotNumber: z.string(),
  expiryDate: dateText,
  warehouseId: z.string(),
  warehouseName: z.string(),
  locationName: z.string(),
  quantity: z.number().int().nonnegative(),
  itemQuantity: z.number().int().nonnegative(),
  safetyStock: z.number().int().nonnegative().nullable(),
})

export const movementSchema = z.object({
  id: z.string(),
  type: z.enum(MOVEMENT_TYPES),
  itemCode: z.string(),
  itemName: z.string(),
  lotNumber: z.string(),
  quantity: z.number().int(),
  occurredAt: z.string(),
  actor: z.string(),
  reason: z.string(),
  partnerName: z.string().nullable(),
})

/** 입고 등록에서 고르는 품목(품목 모듈의 목록 응답에서 필요한 값만 읽는다) */
export const itemOptionSchema = z.looseObject({ id: z.string(), itemCode: z.string(), name: z.string(), sellPrice: z.number().optional() })

const pageOf = <T extends z.ZodType>(item: T) => z.object({ items: z.array(item), totalCount: z.number().int().nonnegative() })

export const stockPageSchema = pageOf(stockSchema)
export const movementPageSchema = pageOf(movementSchema)
export const itemOptionPageSchema = pageOf(itemOptionSchema)

export type Warehouse = z.infer<typeof warehouseSchema>
export type Stock = z.infer<typeof stockSchema>
export type Movement = z.infer<typeof movementSchema>
export type ItemOption = z.infer<typeof itemOptionSchema>

export const orderSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  supplierName: z.string(),
  itemId: z.string(),
  itemCode: z.string(),
  itemName: z.string(),
  quantity: z.number().int().positive(),
  receivedQuantity: z.number().int().nonnegative(),
  orderedAt: z.string(),
  status: z.enum(['open', 'done', 'cancelled']),
})
export const orderPageSchema = z.object({ items: z.array(orderSchema), totalCount: z.number().int().nonnegative() })
export type PurchaseOrder = z.infer<typeof orderSchema>

export const reorderSuggestionSchema = z.object({
  itemId: z.string(),
  itemCode: z.string(),
  itemName: z.string(),
  safetyStock: z.number().int().nonnegative(),
  availableQuantity: z.number().int().nonnegative(),
  pendingQuantity: z.number().int().nonnegative(),
  suggestedQuantity: z.number().int().positive(),
})
export const reorderPageSchema = z.object({ items: z.array(reorderSuggestionSchema), totalCount: z.number().int().nonnegative() })
export type ReorderSuggestion = z.infer<typeof reorderSuggestionSchema>

export const salesOrderSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  customerName: z.string(),
  itemId: z.string(),
  itemCode: z.string(),
  itemName: z.string(),
  quantity: z.number().int().positive(),
  shippedQuantity: z.number().int().nonnegative(),
  availableQuantity: z.number().int().nonnegative(),
  unitPrice: z.number().int().nonnegative(),
  orderedAt: z.string(),
  status: z.enum(['open', 'done', 'cancelled']),
})
export const salesOrderPageSchema = pageOf(salesOrderSchema)
export type SalesOrder = z.infer<typeof salesOrderSchema>

export const saleSchema = z.object({
  id: z.string(),
  shippedAt: dateText,
  orderNumber: z.string(),
  customerName: z.string(),
  itemCode: z.string(),
  itemName: z.string(),
  quantity: z.number().int().positive(),
  unitPrice: z.number().int().nonnegative(),
  amount: z.number().int().nonnegative(),
})
export const salesPageSchema = pageOf(saleSchema).extend({ totalAmount: z.number().int().nonnegative() })

/** 수주 등록 폼의 값 */
export interface SalesOrderValues {
  customerName: string
  itemId: string
  quantity: string
  unitPrice: string
}

/** 매출 현황의 검색 조건. 빈 글자는 제한 없음 */
export interface SalesFilter {
  from: string
  to: string
  customer: string
}

/** 발주 등록 폼의 값 */
export interface OrderValues {
  supplierName: string
  itemId: string
  quantity: string
}

/** 입고 등록 폼의 값. 모두 글자로 받고 검사한 뒤 요청 본문으로 바꾼다 */
export interface ReceiveValues {
  /** 발주에 대한 입고면 그 발주의 id */
  orderId?: string | undefined
  itemId: string
  lotNumber: string
  manufactureDate: string
  expiryDate: string
  quantity: string
  warehouseId: string
  locationId: string
  partnerId: string
  reason: string
}

/** 출고 폼의 값 */
export interface ReleaseValues {
  /** 수주에 대한 출고면 그 수주의 id */
  salesOrderId?: string | undefined
  stockId: string
  quantity: string
  partnerId: string
  reason: string
}

/** 재고 이동 폼의 값. 도착 창고와 위치를 받는다 */
export interface TransferValues {
  stockId: string
  quantity: string
  warehouseId: string
  locationId: string
  reason: string
}

/** 재고 실사 폼의 값 */
export interface CountValues {
  stockId: string
  actualQuantity: string
  reason: string
}
