import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useInventoryApi } from './useInventory'
import { INVENTORY_KEY } from '../configs/query-keys'

/** 품목을 고른 뒤 그 품목의 재고 한 줄을 고르는 상태. 출고, 이동, 실사가 함께 쓴다 */
export function useStockChoice(initialItemId = '') {
  const api = useInventoryApi()
  const [itemId, setItemId] = useState(initialItemId)
  const [stockId, setStockId] = useState('')
  const items = useQuery({ queryKey: [...INVENTORY_KEY, 'item-options'], queryFn: ({ signal }) => api.items(signal) })
  const item = items.data?.items.find((candidate) => candidate.id === itemId)
  const stocks = useQuery({
    queryKey: [...INVENTORY_KEY, 'item-stocks', itemId],
    queryFn: ({ signal }) => (item === undefined ? Promise.resolve([]) : api.itemStocks(item, signal)),
    enabled: item !== undefined,
  })

  return {
    itemId,
    stockId,
    items: items.data?.items ?? [],
    stocks: stocks.data ?? [],
    stock: stocks.data?.find((candidate) => candidate.id === stockId),
    loaded: stocks.isSuccess,
    loadFailed: items.isError || stocks.isError,
    chooseItem(id: string) {
      setItemId(id)
      setStockId('')
    },
    chooseStock: setStockId,
    reset() {
      setItemId('')
      setStockId('')
    },
  }
}

export type StockChoice = ReturnType<typeof useStockChoice>
