import { describe, expect, test } from 'vitest'
import { assertSecureUrl } from './secure-url'

describe('인증 요청 주소', () => {
  test.each(['http://example.com/api', ' HTTP://example.com', 'ht\ttp://example.com'])('외부 http %j는 막는다', (url) => {
    expect(() => assertSecureUrl(url, false, 'https:')).toThrow()
  })

  test.each(['https://example.com', '/api', 'http://localhost:8080', 'http://127.0.0.1'])('%s는 허용한다', (url) => {
    expect(() => assertSecureUrl(url, false, 'https:')).not.toThrow()
  })

  test('프로토콜을 생략한 주소는 화면의 프로토콜을 따른다', () => {
    expect(() => assertSecureUrl('//example.com', false, 'http:')).toThrow()
    expect(() => assertSecureUrl('//example.com', false, 'https:')).not.toThrow()
  })

  test('역슬래시로 쓴 외부 주소도 막는다', () => {
    expect(() => assertSecureUrl('\\\\example.com', false, 'http:')).toThrow()
  })

  test('명시적으로 허용하면 막지 않는다', () => {
    expect(() => assertSecureUrl('http://example.com', true)).not.toThrow()
  })
})
