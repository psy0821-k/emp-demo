import type { ReactNode } from 'react'
import { useAdminText } from '../../locales/admin-text'
import type { AdminUser } from '../../types/admin-types'

interface AdminHeaderProps {
  /** 왼쪽에 보일 제품 이름이나 로고 */
  title?: ReactNode
  /** 로그인한 사용자(표시용). 없으면 보이지 않는다 */
  user?: AdminUser | undefined
  /** 있을 때만 로그아웃 버튼이 보인다. 로그아웃 처리 자체는 로그인 모듈이 한다 */
  onLogout?: (() => void) | undefined
  /** 오른쪽 자리. 알림, 시계, 언어 선택 같은 것을 끼운다 */
  actions?: ReactNode
}

/** 관리자 화면 위쪽 막대. 사용자 이름과 역할, 로그아웃 버튼, 오른쪽 자리를 보인다 */
export function AdminHeader({ title, user, onLogout, actions }: AdminHeaderProps) {
  const text = useAdminText()
  return (
    <header className="emp-header">
      <div className="emp-header-title">{title}</div>
      <div className="emp-header-tools">
        {actions}
        {user !== undefined && (
          <span>
            {user.name}
            {user.role !== undefined && <small>{user.role}</small>}
          </span>
        )}
        {onLogout !== undefined && (
          <button type="button" onClick={onLogout}>
            {text('logout')}
          </button>
        )}
      </div>
    </header>
  )
}
