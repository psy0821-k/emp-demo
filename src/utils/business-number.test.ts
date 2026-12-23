import { describe, expect, test } from 'vitest'
import { formatBusinessNumber, isValidBusinessNumber } from './business-number'

describe('사업자등록번호', () => {
  test('검증 숫자가 맞아야 한다', () => {
    // 앞 9자리 123456789의 검증 숫자는 1이다
    expect(isValidBusinessNumber('1234567891')).toBe(true)
    expect(isValidBusinessNumber('1234567890')).toBe(false)
  })

  test('10자리가 아니면 틀렸다', () => {
    expect(isValidBusinessNumber('123456789')).toBe(false)
  })

  test('입력 중에도 서식을 넣는다', () => {
    expect(formatBusinessNumber('1234')).toBe('123-4')
    expect(formatBusinessNumber('1234567891')).toBe('123-45-67891')
  })
})
