import type { DocumentText, DocumentTextKey } from './document-text-keys'

import ko from './ko/document.json'
import en from './en/document.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<DocumentTextKey>(ko, en)

export const documentText: DocumentText = (key) => MESSAGES(key)

/** 문서함 화면 문구 */
export function useDocumentText(): DocumentText {
  return documentText
}
