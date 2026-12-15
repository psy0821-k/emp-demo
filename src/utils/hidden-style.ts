import type { CSSProperties } from 'react'

/** 화면에는 보이지 않고 화면 낭독기만 읽게 하는 모양 */
export const HIDDEN_STYLE: CSSProperties = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
}
