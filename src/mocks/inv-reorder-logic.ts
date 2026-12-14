import type { InvRefs, InvState } from './inv-logic'

/**
 * 안전재고에 못 미치는 품목과 발주할 수량(많이 모자란 것부터).
 * 제안 수량은 안전재고에서 쓸 수 있는 재고(유효기간이 지나지 않은 것)와 아직 안 들어온 발주 수량을 뺀 값이다.
 */
export function listReorderSuggestions(state: InvState, refs: InvRefs, today: string) {
  return refs.items
    .flatMap((item) => {
      const safetyStock = state.safety[item.id]
      if (!item.active || safetyStock === undefined) return []
      const availableQuantity = state.stocks
        .filter((stock) => stock.itemId === item.id && stock.expiryDate >= today)
        .reduce((sum, stock) => sum + stock.quantity, 0)
      const pendingQuantity = state.orders
        .filter((order) => order.itemId === item.id && order.status === 'open')
        .reduce((sum, order) => sum + order.quantity - order.receivedQuantity, 0)
      const suggestedQuantity = safetyStock - availableQuantity - pendingQuantity
      if (suggestedQuantity <= 0) return []
      return [
        {
          itemId: item.id,
          itemCode: item.itemCode,
          itemName: item.name,
          safetyStock,
          availableQuantity,
          pendingQuantity,
          suggestedQuantity,
        },
      ]
    })
    .sort((a, b) => b.suggestedQuantity - a.suggestedQuantity)
}
