import { useCallback, useSyncExternalStore } from 'react'
import { DEFAULT_THEME_PREFERENCE, THEME_PREFERENCES, THEME_STORAGE_KEY } from '../configs/theme-config'
import type { ThemePreference } from '../configs/theme-config'

const DARK_QUERY = '(prefers-color-scheme: dark)'
const listeners = new Set<() => void>()

function isThemePreference(value: unknown): value is ThemePreference {
  return THEME_PREFERENCES.some((preference) => preference === value)
}

function readPreference(): ThemePreference {
  const stored = localStorage.getItem(THEME_STORAGE_KEY)
  return isThemePreference(stored) ? stored : DEFAULT_THEME_PREFERENCE
}

/** 선택값을 실제 적용할 테마(light, dark)로 바꾼다 */
function resolveTheme(preference: ThemePreference): 'light' | 'dark' {
  if (preference !== 'system') return preference
  return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light'
}

function applyTheme(preference: ThemePreference): void {
  document.documentElement.dataset['theme'] = resolveTheme(preference)
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  const media = window.matchMedia(DARK_QUERY)
  const onSystemChange = () => {
    applyTheme(readPreference())
    listener()
  }
  media.addEventListener('change', onSystemChange)
  return () => {
    listeners.delete(listener)
    media.removeEventListener('change', onSystemChange)
  }
}

/** 앱을 그리기 전에 저장된 테마를 적용한다(깜빡임 방지) */
export function initTheme(): void {
  applyTheme(readPreference())
}

/** 테마 선택값과 바꾸는 함수. 선택은 localStorage에 저장된다 */
export function useTheme(): { preference: ThemePreference; setPreference: (next: ThemePreference) => void } {
  const preference = useSyncExternalStore(subscribe, readPreference)
  const setPreference = useCallback((next: ThemePreference) => {
    localStorage.setItem(THEME_STORAGE_KEY, next)
    applyTheme(next)
    listeners.forEach((listener) => listener())
  }, [])
  return { preference, setPreference }
}
