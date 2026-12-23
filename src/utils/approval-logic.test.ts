import { describe, expect, test } from 'vitest'
import { EMPTY_APPROVAL, findApprovalError, toApprovalBody } from './approval-logic'

const LEAVE = {
  ...EMPTY_APPROVAL,
  form: 'leave' as const,
  title: '휴가',
  content: '내용',
  approverIds: ['2', '', ''] as [string, string, string],
  startDate: '2027-07-05',
}

describe('하루 휴가', () => {
  test('종료일을 비우면 시작일 하루로 보낸다', () => {
    expect(findApprovalError(LEAVE)).toBeUndefined()
    expect(toApprovalBody(LEAVE).leave).toEqual({ type: 'annual', startDate: '2027-07-05', endDate: '2027-07-05' })
  })

  test('반차도 날짜 하나만 고르면 된다', () => {
    expect(findApprovalError({ ...LEAVE, leaveType: 'half' })).toBeUndefined()
  })

  test('시작일이 없으면 거절한다', () => {
    expect(findApprovalError({ ...LEAVE, startDate: '' })).toBe('errPeriod')
  })
})
