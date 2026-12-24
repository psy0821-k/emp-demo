import { authMockHandlers } from './auth-mock-handlers'
import { hrHandlers } from './hr-handlers'
import { appointmentHandlers } from './appointment-handlers'
import { certificateHandlers } from './certificate-handlers'
import { approvalHandlers } from './approval-handlers'
import { attendanceHandlers } from './attendance-handlers'
import { payrollHandlers } from './payroll-handlers'
import { accountingHandlers } from './accounting-handlers'
import { expenseHandlers } from './expense-handlers'
import { mdHandlers } from './md-handlers'
import { invHandlers } from './inv-handlers'
import { supplyHandlers } from './supply-handlers'
import { assetHandlers } from './asset-handlers'
import { maintenanceHandlers } from './maintenance-handlers'
import { documentHandlers } from './document-handlers'
import { searchHandlers } from './search-handlers'
import { adminAccountHandlers } from './admin-account-handlers'
import { auditLogHandlers } from './audit-log-handlers'
import { translationHandlers } from './translation-handlers'
import { trainingHandlers } from './training-handlers'
import { contractHandlers } from './contract-handlers'
import { boardHandlers } from './board-handlers'
import { dashboardCardHandlers } from './dashboard-card-handlers'
import { API_BASE_URL, isServerEnabled } from './mock-config'
import { serverBridgeHandlers } from './server-bridge'
import { SERVER_ROUTES } from './server-routes'

/** 목 서버가 처리하는 요청. 기능마다 핸들러를 더한다 */
const mockHandlers = [
  ...authMockHandlers,
  ...hrHandlers,
  ...appointmentHandlers,
  ...certificateHandlers,
  ...approvalHandlers,
  ...attendanceHandlers,
  ...payrollHandlers,
  ...accountingHandlers,
  ...expenseHandlers,
  ...mdHandlers,
  ...invHandlers,
  ...supplyHandlers,
  ...assetHandlers,
  ...maintenanceHandlers,
  ...documentHandlers,
  ...searchHandlers,
  ...adminAccountHandlers,
  ...auditLogHandlers,
  ...translationHandlers,
  ...trainingHandlers,
  ...contractHandlers,
  ...boardHandlers,
  ...dashboardCardHandlers,
]

const routeOf = ({ info }: (typeof mockHandlers)[number]): string => `${String(info.method)} ${String(info.path).replace(API_BASE_URL, '')}`

export const handlers = isServerEnabled()
  ? [...serverBridgeHandlers, ...mockHandlers.filter((handler) => !SERVER_ROUTES.includes(routeOf(handler)))]
  : mockHandlers
