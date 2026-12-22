import { translateRegistered } from '../../i18n/translate-label'
import { Link } from 'react-router'
import { PASSWORD_ROUTE } from '../../configs/auth-config'
import { useAdminText } from '../../locales/admin-text'
import { useAuthText } from '../../locales/auth-text'
import { useLogout } from '../../hooks/useLogout'
import { useAuth } from '../../hooks/useAuth'

/** 헤더의 사용자 이름과 로그아웃 버튼 */
export function UserMenu() {
  const { user } = useAuth()
  const { logout, isPending, error } = useLogout()
  const text = useAuthText()
  const adminText = useAdminText()
  if (user === null) return null
  return (
    <div className="emp-user-menu">
      <span>{user.role ? `${user.name} (${translateRegistered(user.role.name)})` : user.name}</span>
      <Link to={PASSWORD_ROUTE}>{text('changePassword')}</Link>
      <button type="button" onClick={() => void logout()} disabled={isPending}>
        {adminText('logout')}
      </button>
      {error !== undefined && <span role="alert">{error}</span>}
    </div>
  )
}
