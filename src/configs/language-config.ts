/** 화면 언어 목록과 저장소 이름 */
export const LANGUAGES = ['ko', 'en'] as const
export type Language = (typeof LANGUAGES)[number]

export const DEFAULT_LANGUAGE: Language = 'ko'
export const LANGUAGE_STORAGE_KEY = 'emp-language'

/** 숫자, 날짜, 통화 서식(`Intl`)에 쓰는 로캘. 언어를 더하면 여기에도 한 줄 더한다 */
export const LANGUAGE_LOCALES: Record<Language, string> = {
  ko: 'ko-KR',
  en: 'en-US',
}

/** 언어 선택 목록에 보일 이름(각 언어로 적는다) */
export const LANGUAGE_LABELS: Record<Language, string> = {
  ko: '한국어',
  en: 'English',
}
