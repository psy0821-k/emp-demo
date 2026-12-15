import type { ReactNode } from 'react'

interface CardGridProps {
  children: ReactNode
  /** 카드 한 장의 최소 너비(px). 화면이 좁아지면 열 수가 줄어든다. 기본 200 */
  minCardWidth?: number | undefined
}

/** 카드를 화면 너비에 맞춰 나란히 놓는 반응형 그리드 */
export function CardGrid({ children, minCardWidth = 200 }: CardGridProps) {
  return (
    <div style={{ display: 'grid', gap: 16, gridTemplateColumns: `repeat(auto-fit, minmax(min(${minCardWidth}px, 100%), 1fr))` }}>
      {children}
    </div>
  )
}
