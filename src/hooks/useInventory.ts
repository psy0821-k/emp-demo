import { useMemo } from 'react'
import { createInventoryApi } from '../services/inventory-api'
import { useInventoryConnection } from '../contexts/InventoryContext'

/** 재고 API. 연결이 바뀔 때만 다시 만든다 */
export function useInventoryApi() {
  const { client, paths } = useInventoryConnection()
  return useMemo(() => createInventoryApi(client, { paths }), [client, paths])
}
