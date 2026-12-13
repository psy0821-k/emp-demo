import { z } from 'zod'
import { textField } from '../field-rules'

export const contactFormSchema = z.object({
  name: textField({ label: "이름", required: true, max: 50 }),
  email: textField({ label: "이메일", required: true, format: 'email' }),
  content: textField({ label: "내용", max: 1000 }),
})

export type ContactFormInput = z.input<typeof contactFormSchema>
export type ContactFormValues = z.output<typeof contactFormSchema>

export const contactFormDefaults: ContactFormInput = {
  name: "",
  email: "",
  content: "",
}
