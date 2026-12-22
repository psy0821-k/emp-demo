import { useCallback, useSyncExternalStore } from 'react'
import { DEFAULT_LANGUAGE, LANGUAGES, LANGUAGE_STORAGE_KEY } from '../configs/language-config'
import type { Language } from '../configs/language-config'

const listeners = new Set<() => void>()

function isLanguage(value: unknown): value is Language {
  return LANGUAGES.some((language) => language === value)
}

/** 저장된 언어. 없거나 알 수 없으면 기본 언어다 */
export function getLanguage(): Language {
  const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY)
  return isLanguage(stored) ? stored : DEFAULT_LANGUAGE
}

/** 앱을 그리기 전에 <html lang>을 맞춘다 */
export function initLanguage(): void {
  document.documentElement.lang = getLanguage()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** 현재 언어와 바꾸는 함수. 선택은 localStorage에 저장된다 */
export function useLanguage(): { language: Language; setLanguage: (next: Language) => void } {
  const language = useSyncExternalStore(subscribe, getLanguage)
  const setLanguage = useCallback((next: Language) => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, next)
    document.documentElement.lang = next
    listeners.forEach((listener) => listener())
  }, [])
  return { language, setLanguage }
}
