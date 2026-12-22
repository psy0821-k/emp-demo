import { getLocale } from '../i18n/locale'

/** 숫자와 날짜 표기에 쓰는 언어. 화면 언어(한국어, English)를 따른다 */
export function useLocale(): string {
  return getLocale()
}
