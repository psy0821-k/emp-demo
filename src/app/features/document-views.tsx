import type { ReactNode } from 'react'
import { httpClient } from '../../api/http-client-instance'
import { DOCUMENT_ROUTE } from '../../document/document-config'
import { DocumentClientContext } from '../../document/document-context'
import { DocumentPage } from '../../document/document-page'
import { useCanEdit } from './use-can-edit'

const connection = { client: httpClient }

export function DocumentProvider({ children }: { children: ReactNode }) {
  return <DocumentClientContext.Provider value={connection}>{children}</DocumentClientContext.Provider>
}

// 올리기와 수정은 수정 권한이 있을 때만 보인다(서버가 최종으로 검증한다)
export function DocumentRoute() {
  return <DocumentPage canEdit={useCanEdit(DOCUMENT_ROUTE)} />
}
