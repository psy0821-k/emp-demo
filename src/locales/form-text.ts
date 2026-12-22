import type { FormText, FormTextKey } from './form-text-keys'

import ko from './ko/form.json'
import en from './en/form.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<FormTextKey>(ko, en)

/** 폼의 검증 문구 */
export const formText: FormText = (key, values) => MESSAGES(key).replace('{limit}', String(values?.limit))

/** 화면에서 쓰는 폼 문구 */
export function useFormText(): FormText {
  return formText
}
