// @security: 로그인 후 복귀 경로(외부 주소로 이동하는 것 차단)
import type { Location } from 'react-router'

/** 브라우저가 외부 주소로 해석할 수 있는 '//', 역슬래시, 제어 문자를 거른다 */
function isInternalPath(path: string): boolean {
  const hasUnsafeChar = [...path].some((char) => char === '\\' || char.charCodeAt(0) < 32)
  return path.startsWith('/') && !path.startsWith('//') && !hasUnsafeChar
}

/** 보호 라우트가 넘긴 원래 주소를 꺼낸다. 앱 내부 경로가 아니면 fallback */
export function getReturnPath(state: unknown, fallback = '/'): string {
  if (typeof state !== 'object' || state === null || !('from' in state)) return fallback
  const from = state.from as Partial<Location> | undefined
  const path = `${from?.pathname ?? ''}${from?.search ?? ''}${from?.hash ?? ''}`
  return isInternalPath(path) ? path : fallback
}
