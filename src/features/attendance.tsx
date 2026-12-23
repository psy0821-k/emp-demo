import { ATTENDANCE_ROUTES } from '../configs/attendance-config'
import type { AppFeature } from './feature-types'
import { AttendanceProvider } from '../contexts/AttendanceContext/provider'
import { AttendanceSettingsRoute, ScheduleRoute, TeamAttendanceRoute } from './attendance-routes'
import { lazyPage } from './lazy-page'

const MyAttendancePage = lazyPage(() => import('../pages/AttendanceMy'), 'MyAttendancePage')
/** 근태 화면. 권한 모듈과 함께면 아래 주소를 권한 페이지로 등록해야 열린다 */
export const attendanceFeature: AppFeature = {
  name: '근태',
  Provider: AttendanceProvider,
  routes: [
    { path: ATTENDANCE_ROUTES.mine, element: <MyAttendancePage /> },
    { path: ATTENDANCE_ROUTES.schedule, element: <ScheduleRoute /> },
    { path: ATTENDANCE_ROUTES.team, element: <TeamAttendanceRoute /> },
    { path: ATTENDANCE_ROUTES.settings, element: <AttendanceSettingsRoute /> },
  ],
  menu: [
    { path: ATTENDANCE_ROUTES.mine, label: '내 근태' },
    { path: ATTENDANCE_ROUTES.schedule, label: '근무표' },
    { path: ATTENDANCE_ROUTES.team, label: '근태 현황' },
    { path: ATTENDANCE_ROUTES.settings, label: '근태 설정' },
  ],
}
