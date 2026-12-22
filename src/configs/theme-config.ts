/** 화면 테마 선택값과 저장소 이름 */
export const THEME_PREFERENCES = ['light', 'dark', 'system'] as const
export type ThemePreference = (typeof THEME_PREFERENCES)[number]

export const THEME_STORAGE_KEY = 'emp-theme'
export const DEFAULT_THEME_PREFERENCE: ThemePreference = 'system'
