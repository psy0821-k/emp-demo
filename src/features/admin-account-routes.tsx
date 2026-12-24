import { useAuth } from '../hooks/useAuth'
import { useCanEdit } from '../hooks/usePermission'

import { ADMIN_ACCOUNTS_ROUTE } from '../configs/routes'
import { lazyPage } from './lazy-page'

const AccountListPage = lazyPage(() => import('../pages/AdminAccountList'), 'AccountListPage')
/** 쓰기 버튼은 권한이 있을 때만 보이고, 본인 행에는 잠금과 비밀번호 초기화가 없다(서버가 최종으로 검증한다) */
export function AdminAccountRoute() {
  const { user } = useAuth()
  return <AccountListPage canEdit={useCanEdit(ADMIN_ACCOUNTS_ROUTE)} currentAccountId={user?.id} />
}
