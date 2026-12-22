import type { GlobalSearchText, GlobalSearchTextKey } from './global-search-text-keys'

import ko from './ko/global-search.json'
import en from './en/global-search.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<GlobalSearchTextKey>(ko, en)

export const globalSearchText: GlobalSearchText = (key) => MESSAGES(key)

/** 통합검색 화면 문구 */
export function useGlobalSearchText(): GlobalSearchText {
  return globalSearchText
}
