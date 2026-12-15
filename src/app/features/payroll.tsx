import { PAYROLL_ROUTES } from '../../configs/payroll-config'
import { PayslipPage } from '../../pages/Payslip'
import { VoucherPage } from '../../pages/Voucher'
import type { AppFeature } from '../app-feature'
import { PayrollProvider } from '../../contexts/PayrollContext/provider'
import { LedgerRoute, PayrollSettingsRoute } from './payroll-routes'
/** 급여 화면. 권한 모듈과 함께면 아래 주소를 권한 페이지로 등록해야 열린다 */
export const payrollFeature: AppFeature = {
  name: '급여',
  Provider: PayrollProvider,
  routes: [
    { path: PAYROLL_ROUTES.ledger, element: <LedgerRoute /> },
    { path: PAYROLL_ROUTES.settings, element: <PayrollSettingsRoute /> },
    { path: PAYROLL_ROUTES.payslips, element: <PayslipPage /> },
    { path: PAYROLL_ROUTES.voucher, element: <VoucherPage /> },
  ],
  menu: [
    { path: PAYROLL_ROUTES.ledger, label: '급여 대장' },
    { path: PAYROLL_ROUTES.settings, label: '급여 설정' },
    { path: PAYROLL_ROUTES.payslips, label: '내 명세서' },
    { path: PAYROLL_ROUTES.voucher, label: '급여 전표' },
  ],
}
