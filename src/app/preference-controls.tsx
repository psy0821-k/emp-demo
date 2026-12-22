import { LANGUAGES, LANGUAGE_LABELS } from '../configs/language-config'
import type { Language } from '../configs/language-config'
import { THEME_PREFERENCES } from '../configs/theme-config'
import type { ThemePreference } from '../configs/theme-config'
import { useLanguage } from '../i18n/language'
import { useTheme } from '../hooks/useTheme'
import { useAdminText } from '../locales/admin-text'

const isLanguage = (value: string): value is Language => LANGUAGES.some((language) => language === value)
const isThemePreference = (value: string): value is ThemePreference => THEME_PREFERENCES.some((theme) => theme === value)

/** 헤더의 화면 설정: 테마(라이트, 다크, 시스템)와 언어 */
export function PreferenceControls() {
  const text = useAdminText()
  const { preference, setPreference } = useTheme()
  const { language, setLanguage } = useLanguage()
  return (
    <div className="emp-preferences">
      <label>
        {text('theme')}{' '}
        <select value={preference} onChange={({ target }) => isThemePreference(target.value) && setPreference(target.value)}>
          {THEME_PREFERENCES.map((theme) => (
            <option key={theme} value={theme}>
              {text(theme === 'light' ? 'themeLight' : theme === 'dark' ? 'themeDark' : 'themeSystem')}
            </option>
          ))}
        </select>
      </label>
      <label>
        {text('language')}{' '}
        <select value={language} onChange={({ target }) => isLanguage(target.value) && setLanguage(target.value)}>
          {LANGUAGES.map((code) => (
            <option key={code} value={code}>
              {LANGUAGE_LABELS[code]}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
