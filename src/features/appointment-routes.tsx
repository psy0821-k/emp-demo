import { APPOINTMENT_ROUTE } from '../configs/appointment-config'
import { useCanEdit } from '../hooks/usePermission'
import { lazyPage } from './lazy-page'

const AppointmentPage = lazyPage(() => import('../pages/Appointment'), 'AppointmentPage')

// 등록과 취소는 수정 권한이 있을 때만 보인다(서버가 최종으로 검증한다)
export function AppointmentRoute() {
  return <AppointmentPage canEdit={useCanEdit(APPOINTMENT_ROUTE)} />
}
