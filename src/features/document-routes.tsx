import { DOCUMENT_ROUTE } from '../configs/document-config'
import { useCanEdit } from '../hooks/usePermission'
import { lazyPage } from './lazy-page'

const DocumentPage = lazyPage(() => import('../pages/Document'), 'DocumentPage')

// 올리기와 수정은 수정 권한이 있을 때만 보인다(서버가 최종으로 검증한다)
export function DocumentRoute() {
  return <DocumentPage canEdit={useCanEdit(DOCUMENT_ROUTE)} />
}
