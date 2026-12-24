import { ACCOUNTING_ROUTES } from '../configs/accounting-config'
import { useCanEdit } from '../hooks/usePermission'
import { lazyPage } from './lazy-page'

const AccountingPage = lazyPage(() => import('../pages/Accounting'), 'AccountingPage')

// 전표 작성은 수정 권한이 있을 때만 보인다(서버가 최종으로 검증한다)
export function AccountingRoute() {
  return <AccountingPage canEdit={useCanEdit(ACCOUNTING_ROUTES.ledger)} />
}
