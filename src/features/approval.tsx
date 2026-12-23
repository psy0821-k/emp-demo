import { ApprovalNotifier } from '../components/Approval'
import { APPROVAL_ROUTES } from '../configs/approval-config'
import type { AppFeature } from './feature-types'
import { ApprovalProvider } from '../contexts/ApprovalContext/provider'
import { lazyPage } from './lazy-page'

const ApprovalDetailPage = lazyPage(() => import('../pages/ApprovalDetail'), 'ApprovalDetailPage')
const ApprovalInboxPage = lazyPage(() => import('../pages/ApprovalInbox'), 'ApprovalInboxPage')
const ApprovalWritePage = lazyPage(() => import('../pages/ApprovalWrite'), 'ApprovalWritePage')
/** 결재 화면. 권한 모듈과 함께면 결재함 주소를 권한 페이지로 등록해야 열린다. 작성과 상세는 결재함 권한을 따른다 */
export const approvalFeature: AppFeature = {
  name: '결재',
  Provider: ApprovalProvider,
  HeaderActions: ApprovalNotifier,
  routes: [
    { path: APPROVAL_ROUTES.inbox, element: <ApprovalInboxPage /> },
    { path: APPROVAL_ROUTES.write, element: <ApprovalWritePage /> },
    { path: APPROVAL_ROUTES.detail, element: <ApprovalDetailPage /> },
  ],
  menu: [{ path: APPROVAL_ROUTES.inbox, label: '결재함' }],
  pageAliases: [{ path: APPROVAL_ROUTES.detail, pageRoute: APPROVAL_ROUTES.inbox, action: 'read' }],
}
