import type { SupplyText, SupplyTextKey } from './supply-text-keys'

import ko from './ko/supply.json'
import en from './en/supply.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<SupplyTextKey>(ko, en)

export const supplyText: SupplyText = (key) => MESSAGES(key)

/** 부서 공급 화면 문구 */
export function useSupplyText(): SupplyText {
  return supplyText
}
