import { getLocale } from '../i18n/locale'
import type { PaginationText, PaginationTextKey } from './pagination-text-keys'

import ko from './ko/pagination.json'
import en from './en/pagination.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<PaginationTextKey>(ko, en)

export const paginationText: PaginationText = (key, values) =>
  MESSAGES(key).replace('{formatted}', String(values === undefined ? '' : new Intl.NumberFormat(getLocale()).format(values.count)))

/** 페이지네이션 화면 문구 */
export function usePaginationText(): PaginationText {
  return paginationText
}
