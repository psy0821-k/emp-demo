import type { SearchText, SearchTextKey } from './search-text-keys'

import ko from './ko/search.json'
import en from './en/search.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<SearchTextKey>(ko, en)

export const searchText: SearchText = (key) => MESSAGES(key)

/** 검색 화면 문구 */
export function useSearchText(): SearchText {
  return searchText
}
