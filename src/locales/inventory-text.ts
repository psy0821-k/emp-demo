import type { InventoryText, InventoryTextKey } from './inventory-text-keys'

import ko from './ko/inventory.json'
import en from './en/inventory.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<InventoryTextKey>(ko, en)

export const inventoryText: InventoryText = (key, values) =>
  MESSAGES(key, values?.count).replace('{count}', values?.count === undefined ? '' : String(values.count))

/** 재고 화면 문구 */
export function useInventoryText(): InventoryText {
  return inventoryText
}
