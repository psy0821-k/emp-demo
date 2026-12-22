import type { ApiText, ApiTextKey } from './api-text-keys'

import ko from './ko/api.json'
import en from './en/api.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<ApiTextKey>(ko, en)

/** API 오류 문구 */
export const apiText: ApiText = (key, values) => MESSAGES(key).replace('{status}', String(values?.status))
