import type { ReactNode } from 'react'
import { PermissionProvider } from '../../../auth/permission-provider'

export function PermissionFeatureProvider({ children }: { children: ReactNode }) {
  return <PermissionProvider>{children}</PermissionProvider>
}
