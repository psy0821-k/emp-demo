import type { AppFeature } from '../app-feature'
import { AdminAccountProvider } from '../../contexts/AdminAccountContext/provider'
import { AdminAccountRoute } from './admin-account-routes'
import { ADMIN_ACCOUNTS_ROUTE } from '../../configs/routes'
/** 관리자 계정 화면. 권한 모듈과 함께면 /admin-accounts를 권한 페이지로 등록해야 열린다 */
export const adminAccountFeature: AppFeature = {
  name: '관리자 계정',
  Provider: AdminAccountProvider,
  routes: [{ path: ADMIN_ACCOUNTS_ROUTE, element: <AdminAccountRoute /> }],
  menu: [{ path: ADMIN_ACCOUNTS_ROUTE, label: '관리자 계정' }],
}
