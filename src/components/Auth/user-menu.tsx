import { translateRegistered } from '../../i18n/translate-label'
import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { PASSWORD_ROUTE } from '../../configs/auth-config'
import { useAdminText } from '../../locales/admin-text'
import { useAuthText } from '../../locales/auth-text'
import { useLogout } from '../../hooks/useLogout'
import { useAuth } from '../../hooks/useAuth'

/** 열고 닫는 메뉴. 바깥을 누르거나 Esc를 누르거나 화면을 옮기면 닫힌다 */
function useDisclosure() {
  const { pathname } = useLocation()
  // 연 화면의 주소를 기억해, 주소가 달라지면 닫힌 것으로 본다
  const [openedAt, setOpenedAt] = useState<string | null>(null)
  const isOpen = openedAt === pathname
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !ref.current?.contains(event.target)) setOpenedAt(null)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpenedAt(null)
      // 포커스가 사라지지 않게 연 버튼으로 돌려놓는다
      ref.current?.querySelector('button')?.focus()
    }
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [isOpen])

  return { ref, isOpen, toggle: () => setOpenedAt(isOpen ? null : pathname), close: () => setOpenedAt(null) }
}

/** 헤더의 사용자 이름. 누르면 비밀번호 변경과 로그아웃이 나온다 */
export function UserMenu() {
  const { user } = useAuth()
  const { logout, isPending, error } = useLogout()
  const text = useAuthText()
  const adminText = useAdminText()
  const { ref, isOpen, toggle, close } = useDisclosure()
  const panelId = useId()
  if (user === null) return null
  return (
    <div className="emp-user-menu" ref={ref}>
      <button type="button" aria-expanded={isOpen} aria-controls={panelId} onClick={toggle}>
        {user.role ? `${user.name} (${translateRegistered(user.role.name)})` : user.name} <span aria-hidden="true">▾</span>
      </button>
      <div id={panelId} className="emp-user-menu-panel" hidden={!isOpen}>
        <Link to={PASSWORD_ROUTE} onClick={close}>
          {text('changePassword')}
        </Link>
        <button type="button" onClick={() => void logout()} disabled={isPending}>
          {adminText('logout')}
        </button>
      </div>
      {error !== undefined && <span role="alert">{error}</span>}
    </div>
  )
}
