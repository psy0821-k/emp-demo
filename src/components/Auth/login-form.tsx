import { useEffect, useState } from 'react'
import { SLOW_LOGIN_NOTICE_MS } from '../../configs/limits'
import type { ReactNode } from 'react'
import { FormProvider } from 'react-hook-form'
import { useZodForm } from '../../hooks/useZodForm'
import { FormAlert } from '../Form/form-alert'
import { SubmitButton } from '../Form/submit-button'
import { TextField } from '../Form/text-field'
import { useAuthText } from '../../locales/auth-text'
import { loginSchema } from '../../auth/auth-schemas'
import { PasswordField } from './password-field'
import { useAuth } from '../../hooks/useAuth'

interface LoginFormProps {
  /** 로그인 식별자의 이름(예: 이메일) */
  idLabel?: string | undefined
  onSuccess?: (() => void) | undefined
  /** 비밀번호 아래에 넣을 추가 입력(예: 로그인 유지) */
  children?: ReactNode | undefined
}

/** 진행 중인 상태가 정한 시간을 넘겼는지 알려 준다 */
function useIsSlow(isPending: boolean): boolean {
  const [isSlow, setIsSlow] = useState(false)
  useEffect(() => {
    if (!isPending) return
    const timer = setTimeout(() => setIsSlow(true), SLOW_LOGIN_NOTICE_MS)
    return () => {
      clearTimeout(timer)
      setIsSlow(false)
    }
  }, [isPending])
  return isSlow
}

export function LoginForm({ idLabel, onSuccess, children }: LoginFormProps) {
  const text = useAuthText()
  const { login, isExpired } = useAuth()
  const { form, submit, formMessage, isSubmitting } = useZodForm({
    schema: loginSchema,
    defaultValues: { loginId: '', password: '', rememberMe: false },
    onSubmit: async (values) => {
      await login(values)
      onSuccess?.()
    },
  })
  const { errors } = form.formState
  const isSlow = useIsSlow(isSubmitting)

  return (
    <FormProvider {...form}>
      <form onSubmit={submit} noValidate>
        <FormAlert message={formMessage ?? (isExpired ? text('expired') : undefined)} />
        <TextField
          label={idLabel ?? text('idLabel')}
          autoComplete="username"
          error={errors.loginId?.message}
          {...form.register('loginId')}
        />
        <PasswordField
          label={text('password')}
          autoComplete="current-password"
          error={errors.password?.message}
          {...form.register('password')}
        />
        {children}
        <SubmitButton isPending={isSubmitting}>{text('login')}</SubmitButton>
        {isSlow && <p role="status">{text('loginSlow')}</p>}
      </form>
    </FormProvider>
  )
}
