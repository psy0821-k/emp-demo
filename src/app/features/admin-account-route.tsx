import type { ReactNode } from 'react'
import { AccountListPage } from '../../admin-account/account-list-page'
import { AdminAccountClientContext } from '../../admin-account/admin-account-context'
import { httpClient } from '../../api/http-client-instance'
import { useAuth } from '../../auth/use-auth'
import { useCanEdit } from './use-can-edit'

export const ADMIN_ACCOUNTS_ROUTE = '/admin-accounts'

const connection = { client: httpClient }

export function AdminAccountProvider({ children }: { children: ReactNode }) {
  return <AdminAccountClientContext.Provider value={connection}>{children}</AdminAccountClientContext.Provider>
}

/** 쓰기 버튼은 권한이 있을 때만 보이고, 본인 행에는 잠금과 비밀번호 초기화가 없다(서버가 최종으로 검증한다) */
export function AdminAccountRoute() {
  const { user } = useAuth()
  return <AccountListPage canEdit={useCanEdit(ADMIN_ACCOUNTS_ROUTE)} currentAccountId={user?.id} />
}
