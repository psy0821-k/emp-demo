import type { ExpenseText, ExpenseTextKey } from './expense-text-keys'

import ko from './ko/expense.json'
import en from './en/expense.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<ExpenseTextKey>(ko, en)

export const expenseText: ExpenseText = (key) => MESSAGES(key)

/** 경비 화면 문구 */
export function useExpenseText(): ExpenseText {
  return expenseText
}
