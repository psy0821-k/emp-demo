export type AuthTextKey =
  | 'idLabel'
  | 'password'
  | 'showPassword'
  | 'login'
  | 'expired'
  | 'rememberMe'
  | 'loginIdRequired'
  | 'loginIdMax'
  | 'passwordRequired'
  | 'passwordMax'
  | 'connectionFailed'
  | 'retry'
  | 'invalidCredentials'
  | 'loginUnavailable'
  | 'tooManyAttempts'

/** limit은 글자 수의 한계값 */
export type AuthText = (key: AuthTextKey, values?: { limit: number }) => string
