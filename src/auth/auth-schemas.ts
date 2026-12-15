import { z } from 'zod'
import { authText } from '../locales/auth-text'

export const PASSWORD_MAX_LENGTH = 128
/** 이메일 주소의 최대 길이 */
export const LOGIN_ID_MAX_LENGTH = 254

export const loginIdSchema = z
  .string()
  .trim()
  .min(1, { error: () => authText('loginIdRequired') })
  .max(LOGIN_ID_MAX_LENGTH, { error: () => authText('loginIdMax', { limit: LOGIN_ID_MAX_LENGTH }) })

/** 로그인에는 최소 길이를 두지 않는다. 더 짧은 기존 비밀번호도 서버가 판단한다 */
export const passwordSchema = z
  .string()
  .min(1, { error: () => authText('passwordRequired') })
  .max(PASSWORD_MAX_LENGTH, { error: () => authText('passwordMax', { limit: PASSWORD_MAX_LENGTH }) })

export const loginSchema = z.object({
  loginId: loginIdSchema,
  password: passwordSchema,
  rememberMe: z.boolean(),
})

export type LoginFormValues = z.input<typeof loginSchema>
