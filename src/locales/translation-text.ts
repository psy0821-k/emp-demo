import ko from './ko/translation.json'
import en from './en/translation.json'
import { createMessages } from '../i18n/create-messages'
import type { TranslationText, TranslationTextKey } from './translation-text-keys'

const MESSAGES = createMessages<TranslationTextKey>(ko, en)

export const translationText: TranslationText = (key, values) => MESSAGES(key).replace('{limit}', String(values?.limit))

/** 번역 관리 화면 문구 */
export function useTranslationText(): TranslationText {
  return translationText
}
