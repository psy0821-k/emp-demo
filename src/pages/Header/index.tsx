import type { ReactNode } from 'react'

interface PageHeaderProps {
  /** 제목의 id. 화면 영역의 aria-labelledby와 맞춘다 */
  titleId: string
  title: ReactNode
  /** 제목 오른쪽에 둘 주 동작(등록, 내려받기 등) */
  children?: ReactNode | undefined
}

/** 화면 제목과 주 동작을 한 줄에 둔다 */
export function PageHeader({ titleId, title, children }: PageHeaderProps) {
  return (
    <div className="emp-page-header">
      <h2 id={titleId} className="emp-page-title">
        {title}
      </h2>
      {children && <div className="emp-page-actions">{children}</div>}
    </div>
  )
}
