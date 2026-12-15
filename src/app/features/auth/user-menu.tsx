import { useLogout } from '../../../hooks/useLogout'
import { useAuth } from '../../../hooks/useAuth'

/** 헤더의 사용자 이름과 로그아웃 버튼 */
export function UserMenu() {
  const { user } = useAuth()
  const { logout, isPending, error } = useLogout()
  if (user === null) return null
  return (
    <div className="emp-user-menu">
      <span>{user.role ? `${user.name} (${user.role.name})` : user.name}</span>
      <button type="button" onClick={() => void logout()} disabled={isPending}>
        로그아웃
      </button>
      {error !== undefined && <span role="alert">{error}</span>}
    </div>
  )
}
