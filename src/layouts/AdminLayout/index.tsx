import { useState } from 'react'
import type { ReactNode } from 'react'
import { useAdminText } from '../../locales/admin-text'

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

/** 관리자 화면 틀. 헤더, 사이드바, 본문 자리를 잡고 키보드 사용자를 위한 본문 바로가기 링크를 둔다 */
export function AdminLayout({ sidebar, header, children, skipLabel }: AdminLayoutProps) {
  const text = useAdminText()
  // 좁은 화면에서만 쓰는 메뉴 펼침 상태. 넓은 화면에서는 메뉴가 항상 보인다
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const hasSidebar = sidebar !== undefined && sidebar !== null
  return (
    <div className="emp-shell">
      <a href={`#${MAIN_ID}`} className="emp-skip-link">
        {skipLabel ?? text('skipToContent')}
      </a>
      {header}
      <div className="emp-shell-body">
        {hasSidebar && (
          <>
            <button type="button" className="emp-menu-toggle" aria-expanded={isMenuOpen} onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {text(isMenuOpen ? 'closeMenu' : 'openMenu')}
            </button>
            <aside
              className={isMenuOpen ? 'emp-menu emp-menu--open' : 'emp-menu'}
              onClick={(event) => {
                // 메뉴에서 화면을 고르면 접는다
                if (event.target instanceof Element && event.target.closest('a') !== null) setIsMenuOpen(false)
              }}
            >
              {sidebar}
            </aside>
          </>
        )}
        <main id={MAIN_ID} tabIndex={-1} className="emp-content">
          {children}
        </main>
      </div>
    </div>
  )
}
