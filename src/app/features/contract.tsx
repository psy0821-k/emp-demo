import { CONTRACT_ROUTES } from '../../contract/contract-config'
import type { AppFeature } from '../app-feature'
import { ContractProvider, ContractRoute, ContractDetailRoute } from './contract-views'

/** 계약 관리 화면. 권한 모듈과 함께면 메뉴의 주소를 권한 페이지로 등록해야 열린다 */
export const contractFeature: AppFeature = {
  name: '계약 관리',
  Provider: ContractProvider,
  routes: [
    { path: CONTRACT_ROUTES.list, element: <ContractRoute /> },
    { path: CONTRACT_ROUTES.detail, element: <ContractDetailRoute /> },
  ],
  menu: [
    { path: CONTRACT_ROUTES.list, label: '계약 관리' },
  ],
  pageAliases: [{ path: CONTRACT_ROUTES.detail, pageRoute: CONTRACT_ROUTES.list, action: 'read' }],
}
