import { z } from 'zod'
import type { HttpClient, QueryParams } from '../api/types'
import { inventoryPath } from '../inventory/inventory-config'
import type { InventoryConnection } from '../contexts/InventoryContext'
import { toReceiveBody } from '../inventory/inventory-logic'
import {
  itemOptionPageSchema,
  movementPageSchema,
  orderPageSchema,
  reorderPageSchema,
  salesOrderPageSchema,
  salesPageSchema,
  stockPageSchema,
  warehouseSchema,
} from '../inventory/inventory-types'
import type {
  CountValues,
  ItemOption,
  OrderValues,
  ReceiveValues,
  ReleaseValues,
  SalesFilter,
  SalesOrderValues,
  TransferValues,
} from '../inventory/inventory-types'

/** 재고 조회, 창고 관리, 입고 등록. 응답은 검증하고 모양이 다르면 실패한다 */
export function createInventoryApi(client: HttpClient, connection: Pick<InventoryConnection, 'paths'> = {}) {
  return {
    async warehouses(signal?: AbortSignal) {
      return z.array(warehouseSchema).parse(await client.get(inventoryPath(connection, 'warehouses'), { signal }))
    },
    async createWarehouse(body: { code: string; name: string }) {
      return warehouseSchema.parse(await client.post(inventoryPath(connection, 'warehouses'), body))
    },
    async setWarehouseActive(id: string, active: boolean) {
      return warehouseSchema.parse(await client.put(inventoryPath(connection, 'warehouses', id, 'active'), { active }))
    },
    async addLocation(warehouseId: string, body: { name: string; condition: string }) {
      return warehouseSchema.parse(await client.post(inventoryPath(connection, 'warehouses', warehouseId, 'locations'), body))
    },
    async stocks(query: QueryParams, signal?: AbortSignal) {
      return stockPageSchema.parse(await client.get(inventoryPath(connection, 'stocks'), { query, signal }))
    },
    async movements(query: QueryParams, signal?: AbortSignal) {
      return movementPageSchema.parse(await client.get(inventoryPath(connection, 'movements'), { query, signal }))
    },
    /** 입고 등록 화면에서 고르는 사용 중 품목(품목 모듈의 목록 응답을 쓴다) */
    async items(signal?: AbortSignal) {
      return itemOptionPageSchema.parse(
        await client.get(inventoryPath(connection, 'items'), { query: { active: 'true', size: 200, page: 1 }, signal }),
      )
    },
    /** 입고를 등록한다. 재고 수량은 서버가 이력으로 계산하며 화면은 수량을 직접 바꾸지 않는다 */
    async receive(values: ReceiveValues) {
      await client.post(inventoryPath(connection, 'movements'), toReceiveBody(values))
    },
    /** 한 품목의 재고 줄을 유효기간이 빠른 순으로. 품목 코드 검색은 부분 일치라 id로 한 번 더 거른다 */
    async itemStocks(item: ItemOption, signal?: AbortSignal) {
      const query = { item: item.itemCode, sort: 'expiryDate', dir: 'asc', page: 1, size: 100 }
      const page = stockPageSchema.parse(await client.get(inventoryPath(connection, 'stocks'), { query, signal }))
      return page.items.filter((stock) => stock.itemId === item.id)
    },
    async release(values: ReleaseValues) {
      await client.post(inventoryPath(connection, 'movements'), {
        type: 'release',
        stockId: values.stockId,
        quantity: Number(values.quantity),
        partnerId: values.partnerId === '' ? null : values.partnerId,
        reason: values.reason.trim(),
        ...(values.salesOrderId === undefined ? {} : { salesOrderId: values.salesOrderId }),
      })
    },
    async transfer(values: TransferValues) {
      await client.post(inventoryPath(connection, 'movements'), {
        type: 'transfer',
        stockId: values.stockId,
        quantity: Number(values.quantity),
        warehouseId: values.warehouseId,
        locationId: values.locationId,
        reason: values.reason.trim(),
      })
    },
    /** 실사 확정. 화면이 보던 시스템 수량을 함께 보내 그 사이 바뀌었으면 서버가 거절하게 한다 */
    async count(values: CountValues, systemQuantity: number) {
      await client.post(inventoryPath(connection, 'movements'), {
        type: 'adjust',
        stockId: values.stockId,
        systemQuantity,
        actualQuantity: Number(values.actualQuantity),
        reason: values.reason.trim(),
      })
    },
    async orders(signal?: AbortSignal) {
      return orderPageSchema.parse(await client.get(inventoryPath(connection, 'orders'), { query: { page: 1, size: 100 }, signal }))
    },
    async createOrder(values: OrderValues) {
      await client.post(inventoryPath(connection, 'orders'), {
        supplierName: values.supplierName.trim(),
        itemId: values.itemId,
        quantity: Number(values.quantity),
      })
    },
    async cancelOrder(id: string) {
      await client.post(inventoryPath(connection, 'orders', id, 'cancel'))
    },
    async salesOrders(signal?: AbortSignal) {
      return salesOrderPageSchema.parse(
        await client.get(inventoryPath(connection, 'salesOrders'), { query: { page: 1, size: 100 }, signal }),
      )
    },
    async createSalesOrder(values: SalesOrderValues) {
      await client.post(inventoryPath(connection, 'salesOrders'), {
        customerName: values.customerName.trim(),
        itemId: values.itemId,
        quantity: Number(values.quantity),
        unitPrice: Number(values.unitPrice),
      })
    },
    async cancelSalesOrder(id: string) {
      await client.post(inventoryPath(connection, 'salesOrders', id, 'cancel'))
    },
    async sales(filter: SalesFilter, signal?: AbortSignal) {
      return salesPageSchema.parse(await client.get(inventoryPath(connection, 'sales'), { query: { ...filter }, signal }))
    },
    async reorderSuggestions(signal?: AbortSignal) {
      return reorderPageSchema.parse(await client.get(inventoryPath(connection, 'reorders'), { signal }))
    },
    async setSafetyStock(itemId: string, safetyStock: number | null) {
      await client.put(inventoryPath(connection, 'safetyStocks', itemId), { safetyStock })
    },
  }
}
