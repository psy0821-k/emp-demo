import type { AuthText, AuthTextKey } from './auth-text-keys'

import ko from './ko/auth.json'
import en from './en/auth.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<AuthTextKey>(ko, en)

export const authText: AuthText = (key, values) => MESSAGES(key).replace('{limit}', String(values?.limit))

/** 인증 화면 문구 */
export function useAuthText(): AuthText {
  return authText
}
