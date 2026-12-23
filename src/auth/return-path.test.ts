import { describe, expect, test } from 'vitest'
import { getReturnPath } from './return-path'

const from = (pathname: string, search = '') => ({ from: { pathname, search, hash: '' } })

describe('로그인 후 복귀 경로', () => {
  test('앱 내부 경로는 검색 문자열까지 돌려준다', () => {
    expect(getReturnPath(from('/employees', '?page=2'))).toBe('/employees?page=2')
  })

  test.each(['//evil.com', '/\\evil.com', '/a\nb', 'https://evil.com'])('외부로 해석될 수 있는 %j는 기본 주소다', (path) => {
    expect(getReturnPath(from(path), '/home')).toBe('/home')
  })

  test('상태가 없으면 기본 주소다', () => {
    expect(getReturnPath(null)).toBe('/')
  })
})
