import { PAYROLL_ROUTES } from '../configs/payroll-config'
import { useCanEdit } from '../hooks/usePermission'
import { lazyPage } from './lazy-page'

const LedgerPage = lazyPage(() => import('../pages/Ledger'), 'LedgerPage')
const PayrollSettingsPage = lazyPage(() => import('../pages/PayrollSettings'), 'PayrollSettingsPage')

// 수정 버튼은 해당 권한 페이지의 수정 권한이 있을 때만 보인다(서버가 최종으로 검증한다)
export function LedgerRoute() {
  return <LedgerPage canEdit={useCanEdit(PAYROLL_ROUTES.ledger)} />
}

export function PayrollSettingsRoute() {
  return <PayrollSettingsPage canEdit={useCanEdit(PAYROLL_ROUTES.settings)} />
}
