import { describe, expect, test } from 'vitest'
import { createAttendanceState, evaluateRecord, isLeaveOverdrawn, isLeaveOverlapped } from './attendance-logic'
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

describe('휴가 기간 겹침', () => {
  const booked = leave('2027-03-02', '2027-03-04')
  const half = leave('2027-03-10', '2027-03-10', 'half')

  test('하루라도 같은 날이 있으면 겹친다', () => {
    expect(isLeaveOverlapped([booked], leave('2027-03-04', '2027-03-05'))).toBe(true)
    expect(isLeaveOverlapped([booked], leave('2027-03-03', '2027-03-03', 'sick'))).toBe(true)
  })

  test('날짜가 이어지기만 하면 겹치지 않는다', () => {
    expect(isLeaveOverlapped([booked], leave('2027-03-05', '2027-03-05'))).toBe(false)
  })

  test('같은 날 반차는 두 번까지 된다', () => {
    expect(isLeaveOverlapped([half], half)).toBe(false)
    expect(isLeaveOverlapped([half, half], half)).toBe(true)
  })

  test('반차가 있는 날에 연차는 겹친다', () => {
    expect(isLeaveOverlapped([half], leave('2027-03-10', '2027-03-10'))).toBe(true)
  })

  test('다른 사람의 휴가는 상관없다', () => {
    expect(isLeaveOverlapped([{ ...booked, userId: 'u2' }], booked)).toBe(false)
  })
})
