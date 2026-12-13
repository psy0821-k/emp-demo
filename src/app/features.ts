import type { AppFeature } from './app-feature'
import { apiFeature } from './features/api'
import { authFeature } from './features/auth'
import { permissionFeature } from './features/permission'
import { feedbackFeature } from './features/feedback'
import { departmentFeature } from './features/department'
import { employeeFeature } from './features/employee'
import { appointmentFeature } from './features/appointment'
import { certificateFeature } from './features/certificate'
import { approvalFeature } from './features/approval'
import { attendanceFeature } from './features/attendance'
import { payrollFeature } from './features/payroll'
import { expenseFeature } from './features/expense'
import { partnerFeature } from './features/partner'
import { itemFeature } from './features/item'
import { inventoryFeature } from './features/inventory'
import { supplyFeature } from './features/supply'
import { assetFeature } from './features/asset'
import { maintenanceFeature } from './features/maintenance'
import { documentFeature } from './features/document'
import { globalSearchFeature } from './features/global-search'
import { adminAccountFeature } from './features/admin-account'
import { auditLogFeature } from './features/audit-log'
import { trainingFeature } from './features/training'
import { contractFeature } from './features/contract'
import { boardFeature } from './features/board'
import { errorPagesFeature } from './features/error-pages'
import { regionFeature } from './features/region'

/** 앱에 연결한 기능. 선행 기능이 앞에 온다 */
export const APP_FEATURES: AppFeature[] = [
  apiFeature,
  authFeature,
  permissionFeature,
  feedbackFeature,
  departmentFeature,
  employeeFeature,
  appointmentFeature,
  certificateFeature,
  approvalFeature,
  attendanceFeature,
  payrollFeature,
  expenseFeature,
  partnerFeature,
  itemFeature,
  inventoryFeature,
  supplyFeature,
  assetFeature,
  maintenanceFeature,
  documentFeature,
  globalSearchFeature,
  adminAccountFeature,
  auditLogFeature,
  trainingFeature,
  contractFeature,
  boardFeature,
  errorPagesFeature,
  regionFeature,
]
