import { useSyncExternalStore } from 'react'
import { BREAKPOINTS } from '../responsive/breakpoints'

export type Breakpoint = 'mobile' | 'tablet' | 'desktop'

interface BreakpointMatches {
  /** 화면이 tablet 기준 너비 이상인가 */
  tablet: boolean
  /** 화면이 desktop 기준 너비 이상인가 */
  desktop: boolean
}

/** 기준 너비를 넘었는지로 화면 구간을 정한다 */
export function getBreakpoint({ tablet, desktop }: BreakpointMatches): Breakpoint {
  if (desktop) return 'desktop'
  return tablet ? 'tablet' : 'mobile'
}

const minWidthQuery = (width: number) => `(min-width: ${width}px)`

const canMatchMedia = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function'

function readBreakpoint(): Breakpoint {
  // 서버 렌더링이나 matchMedia가 없는 환경은 넓은 화면으로 본다
  if (!canMatchMedia()) return 'desktop'
  return getBreakpoint({
    tablet: window.matchMedia(minWidthQuery(BREAKPOINTS.tablet)).matches,
    desktop: window.matchMedia(minWidthQuery(BREAKPOINTS.desktop)).matches,
  })
}

function subscribe(onChange: () => void): () => void {
  if (!canMatchMedia()) return () => undefined
  const lists = [BREAKPOINTS.tablet, BREAKPOINTS.desktop].map((width) => window.matchMedia(minWidthQuery(width)))
  for (const list of lists) list.addEventListener('change', onChange)
  return () => {
    for (const list of lists) list.removeEventListener('change', onChange)
  }
}

/** 지금 화면 구간. 화면 너비가 기준을 넘나들면 다시 그린다 */
export function useBreakpoint(): Breakpoint {
  return useSyncExternalStore(subscribe, readBreakpoint, () => 'desktop')
}
