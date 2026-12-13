/**
 * 링크로 써도 안전한 주소인지. 같은 사이트의 경로(`/`로 시작, `//` 제외), `#`, `?`와
 * `http:`, `https:`, `mailto:`만 허용한다. `javascript:`, `data:` 같은 것은 막는다.
 */
export function isSafeHref(href: string): boolean {
  // 브라우저는 주소 앞의 공백과 제어 문자, 안의 탭과 줄바꿈을 무시하므로 같은 방식으로 지운 뒤 본다
  const value = Array.from(href)
    .filter((character) => character.charCodeAt(0) > 32)
    .join('')
  if (value === '') return false
  if (value.startsWith('//') || value.startsWith('/\\') || value.startsWith('\\')) return false
  if (value.startsWith('/') || value.startsWith('#') || value.startsWith('?')) return true
  return /^(https?|mailto):/i.test(value)
}
