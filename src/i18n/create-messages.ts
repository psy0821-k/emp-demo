import { getLanguage } from './language'
import { getLocale } from './locale'

/**
 * 언어별 JSON 문구에서 현재 언어의 문구를 고르는 함수를 만든다.
 * 영어 번역이 빠진 키는 한국어 문구로 대신한다.
 * 개수(`count`)를 주면 `Intl.PluralRules`가 고른 복수형 키(`키_one`, `키_other` 등)를 먼저 찾는다.
 */
export function createMessages<Key extends string>(
  ko: Record<Key, string>,
  en: Partial<Record<Key, string>>,
): (key: Key, count?: number) => string {
  return (key, count) => {
    if (getLanguage() !== 'en') return ko[key]
    const plural =
      count === undefined
        ? undefined
        : (en as Record<string, string | undefined>)[`${key}_${new Intl.PluralRules(getLocale()).select(count)}`]
    return plural ?? en[key] ?? ko[key]
  }
}
