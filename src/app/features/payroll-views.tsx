import type { ReactNode } from 'react'
import { httpClient } from '../../api/http-client-instance'
import { LedgerPage } from '../../payroll/ledger-page'
import { PAYROLL_ROUTES } from '../../payroll/payroll-config'
import { PayrollClientContext } from '../../payroll/payroll-context'
import { PayrollSettingsPage } from '../../payroll/payroll-settings-page'
import { useCanEdit } from './use-can-edit'

const connection = { client: httpClient }

export function PayrollProvider({ children }: { children: ReactNode }) {
  return <PayrollClientContext.Provider value={connection}>{children}</PayrollClientContext.Provider>
}

// 수정 버튼은 해당 권한 페이지의 수정 권한이 있을 때만 보인다(서버가 최종으로 검증한다)
export function LedgerRoute() {
  return <LedgerPage canEdit={useCanEdit(PAYROLL_ROUTES.ledger)} />
}

export function PayrollSettingsRoute() {
  return <PayrollSettingsPage canEdit={useCanEdit(PAYROLL_ROUTES.settings)} />
}
