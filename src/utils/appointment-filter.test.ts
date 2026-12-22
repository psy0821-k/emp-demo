import { beforeEach, describe, expect, test, vi } from 'vitest'
import { filterAppointments } from './appointment-filter'
import type { SearchableAppointment } from './appointment-filter'

const ITEMS: SearchableAppointment[] = [
  {
    employeeName: '김하나',
    reason: '정기 인사',
    status: 'applied',
    before: { departmentName: '인사팀', position: '사원' },
    after: { departmentName: '재무팀', position: '대리' },
  },
  {
    employeeName: '이둘',
    reason: '팀 이동',
    status: 'scheduled',
    before: { departmentName: '서비스팀', position: '과장' },
    after: { departmentName: '플랫폼팀', position: '과장' },
  },
]

beforeEach(() => {
  // 번역 함수가 읽는 화면 언어 저장소. 기본(한국어)으로 둔다
  vi.stubGlobal('localStorage', { getItem: () => null })
})

describe('filterAppointments', () => {
  test('검색어가 비면 전부 보인다', () => {
    expect(filterAppointments(ITEMS, '  ', 'all')).toHaveLength(2)
  })

  test('직원 이름, 부서, 직급, 사유로 찾는다', () => {
    expect(filterAppointments(ITEMS, '이둘', 'all')).toHaveLength(1)
    expect(filterAppointments(ITEMS, '재무', 'all')[0]?.employeeName).toBe('김하나')
    expect(filterAppointments(ITEMS, '과장', 'all')[0]?.employeeName).toBe('이둘')
    expect(filterAppointments(ITEMS, '팀 이동', 'all')[0]?.employeeName).toBe('이둘')
  })

  test('발령 전 소속으로도 찾는다', () => {
    expect(filterAppointments(ITEMS, '서비스팀', 'all')[0]?.employeeName).toBe('이둘')
  })

  test('상태로 거르고 검색어와 함께 쓸 수 있다', () => {
    expect(filterAppointments(ITEMS, '', 'scheduled').map((item) => item.employeeName)).toEqual(['이둘'])
    expect(filterAppointments(ITEMS, '김하나', 'scheduled')).toEqual([])
  })

  test('영문 대소문자를 구분하지 않는다', () => {
    const items = [{ ...ITEMS[0]!, employeeName: 'Kim Hana' }]
    expect(filterAppointments(items, 'kim h', 'all')).toHaveLength(1)
  })
})
