import { ACCOUNTING_ROUTES } from '../configs/accounting-config'
import type { AppFeature } from './feature-types'
import { AccountingProvider } from '../contexts/AccountingContext/provider'
import { AccountingRoute } from './accounting-routes'

/** 회계 원장 화면. 권한 모듈과 함께면 메뉴의 주소를 권한 페이지로 등록해야 열린다 */
export const accountingFeature: AppFeature = {
  name: '회계',
  Provider: AccountingProvider,
  routes: [{ path: ACCOUNTING_ROUTES.ledger, element: <AccountingRoute /> }],
  menu: [{ path: ACCOUNTING_ROUTES.ledger, label: '회계 원장' }],
}
