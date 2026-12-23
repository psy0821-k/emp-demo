import { describe, expect, test } from 'vitest'
import { createAttendanceState, updateSettings } from './attendance-logic'
import type { AttendanceState, LeaveRequest } from './attendance-logic'
import { findShortages } from './shift-coverage'

/** 2027-03-08은 월요일이고 3월 13일은 토요일이다 */
const MONDAY = '2027-03-08'
const TUESDAY = '2027-03-09'
const SATURDAY = '2027-03-13'

const leave = (userId: string, startDate: string, endDate: string): LeaveRequest => ({ userId, type: 'annual', startDate, endDate })

function withMinimum(minimum: number): AttendanceState {
  const state = createAttendanceState()
  return { ...state, settings: { ...state.settings, minimumStaff: { day: minimum, evening: minimum, night: minimum } } }
}

describe('근무 인원 확인', () => {
  test('빠지면 최소 인원보다 적어지는 날짜를 알려 준다', () => {
    expect(findShortages(withMinimum(2), leave('me', MONDAY, TUESDAY), ['u1'], [])).toEqual([
      { date: MONDAY, shift: 'day', remaining: 1, minimum: 2 },
      { date: TUESDAY, shift: 'day', remaining: 1, minimum: 2 },
    ])
  })

  test('승인된 휴가를 낸 동료는 빼고 센다', () => {
    expect(findShortages(withMinimum(1), leave('me', MONDAY, TUESDAY), ['u1'], [leave('u1', MONDAY, MONDAY)])).toEqual([
      { date: MONDAY, shift: 'day', remaining: 0, minimum: 1 },
    ])
  })

  test('근무조가 다른 동료는 세지 않는다', () => {
    const state = withMinimum(1)
    const night = { ...state, schedule: { [`u1|${MONDAY}`]: 'night' as const } }
    expect(findShortages(night, leave('me', MONDAY, MONDAY), ['u1'], [])).toEqual([
      { date: MONDAY, shift: 'day', remaining: 0, minimum: 1 },
    ])
  })

  test('휴무일과 최소 인원을 정하지 않은 근무는 확인하지 않는다', () => {
    expect(findShortages(withMinimum(5), leave('me', SATURDAY, SATURDAY), [], [])).toEqual([])
    expect(findShortages(createAttendanceState(), leave('me', MONDAY, MONDAY), [], [])).toEqual([])
  })

  test('최소 인원은 0에서 100까지의 정수로 저장한다', () => {
    const state = createAttendanceState()
    const body = { ...state.settings, minimumStaff: { day: 2, evening: 1, night: -1 } }
    expect(updateSettings(state, body).ok).toBe(false)
    const saved = updateSettings(state, { ...body, minimumStaff: { day: 2, evening: 1, night: 0 } })
    expect(saved.ok && saved.state.settings.minimumStaff).toEqual({ day: 2, evening: 1, night: 0 })
  })
})
