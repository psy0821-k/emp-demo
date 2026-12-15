import { AUDIT_LOG_ROUTE } from '../../configs/audit-log-config'
import { AuditLogPage } from '../../pages/AuditLog'
import type { AppFeature } from '../app-feature'
import { AuditLogProvider } from '../../contexts/AuditLogContext/provider'
/** 감사 로그 화면. 권한 모듈과 함께면 이 주소를 권한 페이지로 등록해야 열린다 */
export const auditLogFeature: AppFeature = {
  name: '감사 로그',
  Provider: AuditLogProvider,
  routes: [{ path: AUDIT_LOG_ROUTE, element: <AuditLogPage /> }],
  menu: [{ path: AUDIT_LOG_ROUTE, label: '감사 로그' }],
}
