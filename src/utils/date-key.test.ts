import { describe, expect, test } from 'vitest'
import { addDays, isDateKey, monthRange, shiftMonth } from './date-key'

describe('날짜 키', () => {
  test('윤년을 따른다', () => {
    expect(isDateKey('2028-02-29')).toBe(true)
    expect(isDateKey('2027-02-29')).toBe(false)
    expect(monthRange('2028-02').to).toBe('2028-02-29')
  })

  test('월말과 연말을 넘긴다', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(shiftMonth('2027-01', -1)).toBe('2026-12')
  })
})
