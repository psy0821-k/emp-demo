import type { AccountingText, AccountingTextKey } from './accounting-text-keys'

import ko from './ko/accounting.json'
import en from './en/accounting.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<AccountingTextKey>(ko, en)

export const accountingText: AccountingText = (key) => MESSAGES(key)

/** 회계 화면 문구 */
export function useAccountingText(): AccountingText {
  return accountingText
}
