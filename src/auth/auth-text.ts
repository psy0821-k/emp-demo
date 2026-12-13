import type { AuthText, AuthTextKey } from './auth-text-keys'

const MESSAGES: Record<AuthTextKey, string> = {
  idLabel: '아이디',
  password: '비밀번호',
  showPassword: '비밀번호 보기',
  login: '로그인',
  expired: '로그인이 만료되었습니다.',
  rememberMe: '로그인 유지',
  loginIdRequired: '아이디를 입력해 주세요.',
  loginIdMax: '{limit}자 이하로 입력해 주세요.',
  passwordRequired: '비밀번호를 입력해 주세요.',
  passwordMax: '비밀번호는 {limit}자 이하여야 합니다.',
  connectionFailed: '로그인 상태를 확인할 수 없습니다. 네트워크 연결을 확인해 주세요.',
  retry: '다시 시도',
  invalidCredentials: '아이디 또는 비밀번호를 확인해 주세요.',
  loginUnavailable: '로그인을 처리할 수 없습니다. 잠시 후 다시 시도해 주세요.',
  tooManyAttempts: '로그인 시도가 많습니다. 잠시 후 다시 시도해 주세요.',
}

export const authText: AuthText = (key, values) => MESSAGES[key].replace('{limit}', String(values?.limit))

/** 인증 화면 문구 */
export function useAuthText(): AuthText {
  return authText
}
