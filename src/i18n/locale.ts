import { LANGUAGE_LOCALES } from '../configs/language-config'
import { getLanguage } from './language'

/** 지금 화면 언어의 `Intl` 로캘(예: 'ko-KR', 'en-US'). 시간대와 통화는 로캘이 아니라 지역 설정을 따른다 */
export function getLocale(): string {
  return LANGUAGE_LOCALES[getLanguage()]
}
