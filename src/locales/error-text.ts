import { getLocale } from '../i18n/locale'
import type { ErrorText, ErrorTextKey } from './error-text-keys'

import ko from './ko/error.json'
import en from './en/error.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<ErrorTextKey>(ko, en)

export const errorText: ErrorText = (key) => MESSAGES(key)

/** 오류 화면 문구 */
export function useErrorText(): ErrorText {
  return errorText
}

/** 날짜 표기에 쓰는 언어 */
export function useErrorLocale(): string {
  return getLocale()
}
