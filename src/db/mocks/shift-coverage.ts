import { shiftOf } from './attendance-logic'
import type { AttendanceState, LeaveRequest } from './attendance-logic'
import { addDays } from '../../utils/date-key'

/** 휴가를 승인하면 같은 근무조의 인원이 최소 인원보다 적어지는 날짜를 찾는다. 실제 서버(ShiftCoverage)와 같은 규칙이다 */

const MAX_SPAN_DAYS = 366

export function findShortages(
  state: AttendanceState,
  requested: LeaveRequest,
  colleagueIds: readonly string[],
  approvedLeaves: readonly LeaveRequest[],
) {
  const shortages: { date: string; shift: 'day' | 'evening' | 'night'; remaining: number; minimum: number }[] = []
  let checked = 0
  for (let date = requested.startDate; date <= requested.endDate && checked < MAX_SPAN_DAYS; date = addDays(date, 1)) {
    checked += 1
    const shift = shiftOf(state, requested.userId, date)
    if (shift === 'off') continue
    const minimum = state.settings.minimumStaff[shift]
    if (minimum === 0) continue
    const remaining = colleagueIds.filter(
      (id) =>
        shiftOf(state, id, date) === shift &&
        !approvedLeaves.some((leave) => leave.userId === id && leave.startDate <= date && leave.endDate >= date),
    ).length
    if (remaining < minimum) shortages.push({ date, shift, remaining, minimum })
  }
  return shortages
}
