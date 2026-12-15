import { APPOINTMENT_ROUTE } from '../../configs/appointment-config'
import type { AppFeature } from '../app-feature'
import { AppointmentProvider } from '../../contexts/AppointmentContext/provider'
import { AppointmentRoute } from './appointment-routes'
/** 인사 발령 화면. 권한 모듈과 함께면 이 주소를 권한 페이지로 등록해야 열린다 */
export const appointmentFeature: AppFeature = {
  name: '인사 발령',
  Provider: AppointmentProvider,
  routes: [{ path: APPOINTMENT_ROUTE, element: <AppointmentRoute /> }],
  menu: [{ path: APPOINTMENT_ROUTE, label: '인사 발령' }],
}
