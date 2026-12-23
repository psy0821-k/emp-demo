import { describe, expect, it } from 'vitest'
import { createSeedInvState, receiveStock, transferStock } from './inv-logic'
import type { InvRefs } from './inv-logic'

const NOW = new Date(2026, 11, 23, 10, 0)
const refs: InvRefs = {
  items: [{ id: 'i-1', itemCode: 'IT-1', name: '거즈', active: true, stockManaged: true, unitName: '개' }],
  partners: [],
}
const receipt = {
  type: 'receive',
  itemId: 'i-1',
  lotNumber: 'LOT-1',
  quantity: 1,
  warehouseId: 'w-1',
  locationId: 'l-1',
}

describe('유효기간이 지난 재고', () => {
  const state = createSeedInvState(refs, '2026-12-23')

  it('입고는 거절한다', () => {
    const result = receiveStock(state, refs, { ...receipt, expiryDate: '2026-12-22' }, NOW)
    expect(result).toMatchObject({ ok: false, status: 400, message: '유효기간이 지난 재고는 입고할 수 없습니다.' })
  })

  it('오늘이 유효기간이면 입고한다', () => {
    expect(receiveStock(state, refs, { ...receipt, expiryDate: '2026-12-23' }, NOW).ok).toBe(true)
  })

  it('폐기하러 옮기는 이동은 허용한다', () => {
    const expired = { ...state, stocks: state.stocks.map((stock) => ({ ...stock, expiryDate: '2026-12-01' })) }
    const [stock] = expired.stocks
    const target = expired.warehouses
      .flatMap((warehouse) => warehouse.locations.map((location) => ({ warehouseId: warehouse.id, locationId: location.id })))
      .find(({ locationId }) => locationId !== stock?.locationId)
    const result = transferStock(expired, refs, { type: 'transfer', stockId: stock?.id, quantity: 1, ...target }, NOW)
    expect(result.ok).toBe(true)
  })
})
