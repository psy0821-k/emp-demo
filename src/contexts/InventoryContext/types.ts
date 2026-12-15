import type { HttpClient } from '../../api/types'
import type { INVENTORY_PATHS } from '../../inventory/inventory-config'

export interface InventoryConnection {
  client: HttpClient
  paths?: Partial<Record<keyof typeof INVENTORY_PATHS, string>> | undefined
}
