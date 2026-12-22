import ko from './ko/placeholder.json'
import en from './en/placeholder.json'
import { createMessages } from '../i18n/create-messages'
import type { PlaceholderText, PlaceholderTextKey } from './placeholder-text-keys'

const MESSAGES = createMessages<PlaceholderTextKey>(ko, en)

export const placeholderText: PlaceholderText = (key, values) => MESSAGES(key).replace('{period}', values?.period ?? '')

/** 권한 자리 표시 화면 문구 */
export function usePlaceholderText(): PlaceholderText {
  return placeholderText
}
