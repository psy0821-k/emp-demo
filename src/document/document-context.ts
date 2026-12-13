import { createContext, useContext } from 'react'
import type { DocumentConnection } from './document-config'

/** 문서함 화면이 쓰는 API 클라이언트 */
export const DocumentClientContext = createContext<DocumentConnection | null>(null)

export function useDocumentConnection(): DocumentConnection {
  const connection = useContext(DocumentClientContext)
  if (connection === null) throw new Error('문서함 화면은 DocumentClientContext.Provider 안에서 써야 합니다.')
  return connection
}
