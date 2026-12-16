import { FormProvider } from 'react-hook-form'
import { passwordChangeSchema } from '../../auth/auth-schemas'
import { useAuth } from '../../hooks/useAuth'
import { useZodForm } from '../../hooks/useZodForm'
import { useAuthText } from '../../locales/auth-text'
import { changePassword } from '../../services/auth-api'
import { toast } from '../Feedback'
import { FormAlert } from '../Form/form-alert'
import { SubmitButton } from '../Form/submit-button'
import { PasswordField } from './password-field'

/** 본인 비밀번호 변경 폼. 현재 비밀번호가 틀리면 그 입력칸에 서버 문구를 보인다 */
export function PasswordChangeForm() {
  const text = useAuthText()
  const { client } = useAuth()
  const { form, submit, formMessage, isSubmitting } = useZodForm({
    schema: passwordChangeSchema,
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
    onSubmit: async ({ currentPassword, newPassword }) => {
      await changePassword(client, { currentPassword, newPassword })
      form.reset()
      toast.success(text('passwordChanged'))
    },
  })
  const { errors } = form.formState

  return (
    <FormProvider {...form}>
      <form onSubmit={submit} noValidate>
        <FormAlert message={formMessage} />
        <PasswordField
          label={text('currentPassword')}
          autoComplete="current-password"
          error={errors.currentPassword?.message}
          {...form.register('currentPassword')}
        />
        <PasswordField
          label={text('newPassword')}
          autoComplete="new-password"
          error={errors.newPassword?.message}
          {...form.register('newPassword')}
        />
        <PasswordField
          label={text('confirmPassword')}
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...form.register('confirmPassword')}
        />
        <SubmitButton isPending={isSubmitting}>{text('changePassword')}</SubmitButton>
      </form>
    </FormProvider>
  )
}
