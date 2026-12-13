import { FormAlert } from '../../form/form-alert'
import { TextField } from '../../form/text-field'
import { TextareaField } from '../../form/textarea-field'
import { contactFormDefaults, contactFormSchema } from '../../form/forms/contact-form-schema'
import type { ContactFormInput, ContactFormValues } from '../../form/forms/contact-form-schema'
import { SubmitButton } from '../../form/submit-button'
import { useZodForm } from '../use-zod-form'

interface ContactFormProps {
  onSubmit: (values: ContactFormValues) => Promise<void>
  submitLabel?: string
  /** 처음 채울 값. 읽기 전용 칸의 값도 여기로 넘긴다 */
  defaultValues?: Partial<ContactFormInput>
}

export function ContactForm({ onSubmit, submitLabel = '제출', defaultValues }: ContactFormProps) {
  const initialValues = { ...contactFormDefaults, ...defaultValues }
  const { form, submit, formMessage, isSubmitting } = useZodForm({
    schema: contactFormSchema,
    defaultValues: initialValues,
    onSubmit,
  })
  const { errors } = form.formState

  return (
    <form onSubmit={submit} noValidate>
      <FormAlert message={formMessage} />
      <TextField
        label={"이름"}
        type="text"
        placeholder={"홍길동"}
        required
        error={errors.name?.message}
        {...form.register('name')}
      />
      <TextField
        label={"이메일"}
        type="email"
        placeholder={"user@example.com"}
        required
        error={errors.email?.message}
        {...form.register('email')}
      />
      <TextareaField
        label={"내용"}
        placeholder={"내용을 입력해 주세요."}
        error={errors.content?.message}
        {...form.register('content')}
      />
      <SubmitButton isPending={isSubmitting}>{submitLabel}</SubmitButton>
    </form>
  )
}
