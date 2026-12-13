import { monthRecords } from './attendance-logic'
import { loadAttendanceState } from './attendance-store'

/** 근태 기록에서 계산한 한 달의 초과 근무 시간 */
export function overtimeOf(userId: string, month: string): number {
  const minutes = monthRecords(loadAttendanceState(), userId, month).reduce((sum, record) => sum + record.overtimeMinutes, 0)
  return minutes / 60
}
