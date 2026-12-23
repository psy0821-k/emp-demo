import { describe, expect, test } from 'vitest'
import { createAttendanceState, evaluateRecord, isLeaveOverdrawn } from './attendance-logic'
import type { LeaveRequest } from './attendance-logic'

const leave = (startDate: string, endDate: string, type: LeaveRequest['type'] = 'annual'): LeaveRequest => ({
  userId: 'u1',
  type,
  startDate,
  endDate,
})

describe('초과 근무', () => {
  test('근무 종료 뒤에 출근하면 출근한 때부터 센다', () => {
    const record = { id: 'at-1', userId: 'u1', date: '2027-07-05', clockIn: '2027-07-05 19:00', clockOut: '2027-07-05 20:00', note: '' }
    expect(evaluateRecord(createAttendanceState(), record).overtimeMinutes).toBe(60)
  })
})

describe('잔여 연차', () => {
  // 2027-07-05(월)부터 3주는 평일 15일이다
  const full = leave('2027-07-05', '2027-07-23')

  test('연차 일수까지는 쓸 수 있다', () => {
    expect(isLeaveOverdrawn(createAttendanceState(), [full], full)).toBe(false)
  })

  test('연차 일수를 넘기면 거절한다(반차 포함)', () => {
    const half = leave('2027-08-02', '2027-08-02', 'half')
    expect(isLeaveOverdrawn(createAttendanceState(), [full, half], half)).toBe(true)
  })

  test('병가는 잔여 일수와 상관없다', () => {
    const sick = leave('2027-08-02', '2027-08-02', 'sick')
    expect(isLeaveOverdrawn(createAttendanceState(), [full, sick], sick)).toBe(false)
  })
})
