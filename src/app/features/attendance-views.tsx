import type { ReactNode } from 'react'
import { httpClient } from '../../api/http-client-instance'
import { AttendanceSettingsPage } from '../../attendance/attendance-settings-page'
import { ATTENDANCE_ROUTES } from '../../attendance/attendance-config'
import { AttendanceClientContext } from '../../attendance/attendance-context'
import { SchedulePage } from '../../attendance/schedule-page'
import { TeamAttendancePage } from '../../attendance/team-attendance-page'
import { useCanEdit } from './use-can-edit'

const connection = { client: httpClient }

export function AttendanceProvider({ children }: { children: ReactNode }) {
  return <AttendanceClientContext.Provider value={connection}>{children}</AttendanceClientContext.Provider>
}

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
