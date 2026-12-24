import { ATTENDANCE_ROUTES } from '../configs/attendance-config'
import { useCanEdit } from '../hooks/usePermission'
import { lazyPage } from './lazy-page'

const AttendanceSettingsPage = lazyPage(() => import('../pages/AttendanceSettings'), 'AttendanceSettingsPage')
const SchedulePage = lazyPage(() => import('../pages/AttendanceSchedule'), 'SchedulePage')
const TeamAttendancePage = lazyPage(() => import('../pages/AttendanceTeam'), 'TeamAttendancePage')

// 수정 버튼은 해당 권한 페이지의 수정 권한이 있을 때만 보인다(서버가 최종으로 검증한다)
export function ScheduleRoute() {
  return <SchedulePage canEdit={useCanEdit(ATTENDANCE_ROUTES.schedule)} />
}

export function TeamAttendanceRoute() {
  return <TeamAttendancePage canEdit={useCanEdit(ATTENDANCE_ROUTES.team)} />
}

export function AttendanceSettingsRoute() {
  return <AttendanceSettingsPage canEdit={useCanEdit(ATTENDANCE_ROUTES.settings)} />
}
