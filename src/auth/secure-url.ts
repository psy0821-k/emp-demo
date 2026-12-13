// @security: 인증 요청의 HTTPS 강제
const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]']

/** 암호화되지 않은 외부 주소로 인증 정보를 보내지 않게 막는다. 상대 주소와 localhost는 허용한다 */
export function assertSecureUrl(
  url: string,
  allowInsecureHttp = false,
  pageProtocol: string = globalThis.location?.protocol ?? 'https:',
): void {
  if (allowInsecureHttp) return
  // 브라우저처럼 탭, 줄바꿈, 앞의 공백과 제어 문자를 지우고 역슬래시를 '/'로 읽는다
  const target = url
    .replace(/[\t\n\r]/g, '')
    .replace(/^[^!-\uffff]+/, '')
    .replace(/\\/g, '/')
  // '//host'는 화면의 프로토콜을 따른다
  const absolute = target.startsWith('//') ? `${pageProtocol}${target}` : target
  if (!/^http:/i.test(absolute)) return
  if (LOCAL_HOSTS.includes(new URL(absolute).hostname)) return
  throw new Error(
    '인증 요청은 HTTPS 주소를 써야 합니다. 사내망처럼 꼭 필요한 경우에만 allowInsecureHttp를 켜세요.',
  )
}
