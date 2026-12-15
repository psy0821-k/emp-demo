import type { HttpClient } from '../../types/api-types'
import type { INVENTORY_PATHS } from '../../configs/inventory-config'

export interface InventoryConnection {
  client: HttpClient
  paths?: Partial<Record<keyof typeof INVENTORY_PATHS, string>> | undefined
}
