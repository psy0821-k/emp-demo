import { useMemo } from 'react'
import { createInventoryApi } from '../inventory/inventory-api'
import { useInventoryConnection } from '../inventory/inventory-context'

export const INVENTORY_KEY = ['inventory'] as const

/** 재고 API. 연결이 바뀔 때만 다시 만든다 */
export function useInventoryApi() {
  const { client, paths } = useInventoryConnection()
  return useMemo(() => createInventoryApi(client, { paths }), [client, paths])
}
