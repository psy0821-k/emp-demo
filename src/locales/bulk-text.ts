import type { BulkText, BulkTextKey } from './bulk-text-keys'

import ko from './ko/bulk.json'
import en from './en/bulk.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<BulkTextKey>(ko, en)

export const bulkText: BulkText = (key) => MESSAGES(key)

/** 일괄 작업 화면 문구 */
export function useBulkText(): BulkText {
  return bulkText
}
