import type { TranslationKind } from '../configs/translation-config'

/** 서버에 등록한 이름(한국어)의 영어 번역 한 건 */
export interface TranslationEntry {
  id: string
  kind: TranslationKind
  /** 등록된 한국어 이름. 번역을 찾는 키다 */
  ko: string
  en: string
}

export interface TranslationInput {
  kind: TranslationKind
  ko: string
  en: string
}
