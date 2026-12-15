import type { ReactNode } from 'react'

export type BadgeTone = 'neutral' | 'ok' | 'warn' | 'danger' | 'info'

/** 상태 표시. 색만이 아니라 글자로도 상태를 알 수 있게 문구를 꼭 넣는다 */
export function StatusBadge({ tone = 'neutral', children }: { tone?: BadgeTone | undefined; children: ReactNode }) {
  return <span className={`emp-badge emp-badge--${tone}`}>{children}</span>
}
