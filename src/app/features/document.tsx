import { DOCUMENT_ROUTE } from '../../configs/document-config'
import type { AppFeature } from '../app-feature'
import { DocumentProvider } from '../../contexts/DocumentContext/provider'
import { DocumentRoute } from './document-routes'
/** 문서함 화면. 권한 모듈과 함께면 이 주소를 권한 페이지로 등록해야 열린다 */
export const documentFeature: AppFeature = {
  name: '문서함',
  Provider: DocumentProvider,
  routes: [{ path: DOCUMENT_ROUTE, element: <DocumentRoute /> }],
  menu: [{ path: DOCUMENT_ROUTE, label: '문서함' }],
}
