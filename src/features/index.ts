import type { AppFeature } from './feature-types'
import { apiFeature } from './api'
import { authFeature } from './auth'
import { permissionFeature } from './permission'
import { feedbackFeature } from './feedback'
import { departmentFeature } from './department'
import { employeeFeature } from './employee'
import { appointmentFeature } from './appointment'
import { certificateFeature } from './certificate'
import { approvalFeature } from './approval'
import { attendanceFeature } from './attendance'
import { payrollFeature } from './payroll'
import { expenseFeature } from './expense'
import { accountingFeature } from './accounting'
import { partnerFeature } from './partner'
import { itemFeature } from './item'
import { inventoryFeature } from './inventory'
import { supplyFeature } from './supply'
import { assetFeature } from './asset'
import { maintenanceFeature } from './maintenance'
import { documentFeature } from './document'
import { globalSearchFeature } from './global-search'
import { adminAccountFeature } from './admin-account'
import { auditLogFeature } from './audit-log'
import { translationFeature } from './translation'
import { trainingFeature } from './training'
import { contractFeature } from './contract'
import { boardFeature } from './board'
import { errorPagesFeature } from './error-pages'
import { regionFeature } from './region'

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
  accountingFeature,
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
  translationFeature,
  trainingFeature,
  contractFeature,
  boardFeature,
  errorPagesFeature,
  regionFeature,
]
