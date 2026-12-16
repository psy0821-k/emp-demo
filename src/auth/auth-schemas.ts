import { z } from 'zod'
import { NEW_PASSWORD_MIN_LENGTH } from '../configs/auth-config'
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

/** 비밀번호 변경. 새 비밀번호 규칙은 서버(PasswordPolicy)와 같다 */
export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, { error: () => authText('currentPasswordRequired') }),
    newPassword: z
      .string()
      .min(NEW_PASSWORD_MIN_LENGTH, { error: () => authText('newPasswordMin', { limit: NEW_PASSWORD_MIN_LENGTH }) })
      .max(PASSWORD_MAX_LENGTH, { error: () => authText('passwordMax', { limit: PASSWORD_MAX_LENGTH }) })
      .regex(/[A-Za-z가-힣]/, { error: () => authText('newPasswordMix') })
      .regex(/\d/, { error: () => authText('newPasswordMix') }),
    confirmPassword: z.string(),
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    path: ['newPassword'],
    error: () => authText('newPasswordSame'),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ['confirmPassword'],
    error: () => authText('confirmMismatch'),
  })

export type PasswordChangeValues = z.input<typeof passwordChangeSchema>
