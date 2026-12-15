import type { ReactNode } from 'react'
import type { PageId } from '../configs/permission-pages'
import type { CrudAction } from '../types/permission-types'
import { usePermission } from '../hooks/usePermission'

interface PermissionGuardProps {
  pageId: PageId
  action: CrudAction
  /** 권한이 없을 때 대신 보여 줄 내용 */
  fallback?: ReactNode | undefined
  children: ReactNode
}

/** 권한이 있을 때만 버튼 같은 화면 일부를 보여 준다 */
export function PermissionGuard({ pageId, action, fallback = null, children }: PermissionGuardProps) {
  const { can } = usePermission()
  return can(pageId, action) ? children : fallback
}
