import type { ItemText, ItemTextKey, ItemTextValues } from './item-text-keys'

import ko from './ko/item.json'
import en from './en/item.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<ItemTextKey>(ko, en)

/** 문구 안의 `{label}`, `{limit}` 자리를 채운다 */
function fill(message: string, values: ItemTextValues | undefined): string {
  if (values === undefined) return message
  return message
    .replace('{label}', values.label ?? '')
    .replace('{limit}', values.limit === undefined ? '' : String(values.limit))
    .replace('{row}', values.row === undefined ? '' : String(values.row))
    .replace('{count}', values.count === undefined ? '' : String(values.count))
    .replace('{message}', values.message ?? '')
}

export const itemText: ItemText = (key, values) => fill(MESSAGES(key, values?.count), values)

/** 품목 화면 문구 */
export function useItemText(): ItemText {
  return itemText
}
