import { useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { useAdminText } from './admin-text'

/** 본문 바로가기 링크가 가리키는 본문 영역의 id */
const MAIN_ID = 'admin-main'

interface AdminLayoutProps {
  /** 왼쪽 자리(사이드바 메뉴). 없으면 본문만 보인다 */
  sidebar?: ReactNode
  /** 위쪽 자리(헤더) */
  header?: ReactNode
  children: ReactNode
  /** 본문 바로가기 링크 문구. 안 주면 기본 문구 */
  skipLabel?: string | undefined
}

const HIDDEN_STYLE: CSSProperties = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
}

/** 관리자 화면 틀. 헤더, 사이드바, 본문 자리를 잡고 키보드 사용자를 위한 본문 바로가기 링크를 둔다 */
export function AdminLayout({ sidebar, header, children, skipLabel }: AdminLayoutProps) {
  const text = useAdminText()
  const [isSkipFocused, setIsSkipFocused] = useState(false)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <a
        href={`#${MAIN_ID}`}
        style={isSkipFocused ? { position: 'absolute', zIndex: 1, padding: 8, background: 'var(--emp-color-surface, #fff)' } : HIDDEN_STYLE}
        onFocus={() => setIsSkipFocused(true)}
        onBlur={() => setIsSkipFocused(false)}
      >
        {skipLabel ?? text('skipToContent')}
      </a>
      {header}
      <div style={{ display: 'flex', flex: 1, minHeight: 0 }}>
        {sidebar !== undefined && sidebar !== null && (
          <aside style={{ flex: '0 0 240px', padding: 16, borderRight: '1px solid var(--emp-color-border, #ccc)' }}>{sidebar}</aside>
        )}
        <main id={MAIN_ID} tabIndex={-1} style={{ flex: 1, minWidth: 0, padding: 24 }}>
          {children}
        </main>
      </div>
    </div>
  )
}
