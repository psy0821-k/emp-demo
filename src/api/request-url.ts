import type { QueryParams } from '../types/api-types'

/** '.'과 '..' 조각 */
const DOT_SEGMENT = /^\.{1,2}$/

/** 서버나 프록시가 풀어 읽을 수 있는 형태(여러 번 인코딩한 것 포함)를 되돌린다. 검사에만 쓴다 */
function decodeSeparators(pathname: string): string {
  return pathname
    .replace(/%(?:25)+(?=[0-9a-f]{2})/gi, '%')
    .replace(/%2e/gi, '.')
    .replace(/%2f|%5c/gi, '/')
    .replace(/%3b/gi, ';')
}

function hasDotSegment(pathname: string): boolean {
  // ';' 뒤는 일부 서버가 경로 매개변수로 떼어 내므로 앞부분만 본다
  return decodeSeparators(pathname)
    .split(/[/\\]/)
    .some((segment) => DOT_SEGMENT.test(segment.split(';')[0] ?? ''))
}

/**
 * 경로를 정리해 경로 부분과 쿼리 부분으로 나눈다. 다른 호스트나 상위 경로를 가리키면 막는다.
 * 브라우저는 주소의 탭과 줄바꿈, 끝의 공백과 제어 문자를 지우고 역슬래시를 '/'로 읽으므로 같은 기준으로 검사한다.
 */
function splitPath(path: string): { pathname: string; search: string } {
  const [withoutHash = ''] = path.replace(/[\t\n\r]/g, '').split('#')
  // '!'(0x21)보다 앞선 문자는 공백과 제어 문자다
  const target = withoutHash.replace(/^[/\\]+/, '').replace(/[^!-￿]+$/, '')
  const [pathname = '', ...rest] = target.split('?')
  if (hasDotSegment(pathname)) {
    throw new Error('요청 경로에는 상위 경로 조각(., ..)을 쓸 수 없습니다.')
  }
  return { pathname, search: rest.join('?') }
}

/** 기본 주소, 경로, 쿼리를 합쳐 요청 주소를 만든다. 경로에 이미 쿼리가 있으면 이어 붙인다 */
export function buildUrl(baseUrl: string, path: string, query?: QueryParams): string {
  const base = baseUrl.replace(/\/+$/, '')
  const { pathname, search } = splitPath(path)

  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value === undefined) continue
    for (const item of [value].flat()) params.append(key, String(item))
  }

  const queryString = [search, params.toString()].filter(Boolean).join('&')
  return `${base}/${pathname}${queryString === '' ? '' : `?${queryString}`}`
}
