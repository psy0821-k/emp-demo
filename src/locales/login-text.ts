import ko from './ko/login.json'
import en from './en/login.json'
import { createMessages } from '../i18n/create-messages'
import type { LoginText, LoginTextKey } from './login-text-keys'

const MESSAGES = createMessages<LoginTextKey>(ko, en)

export const loginText: LoginText = (key, values) => MESSAGES(key).replace('{period}', values?.period ?? '')

/** 로그인 화면 소개 문구 */
export function useLoginText(): LoginText {
  return loginText
}
