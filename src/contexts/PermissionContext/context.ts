import { createContext } from 'react'
import type { PermissionStore } from '../../auth/permission-store'

export const PermissionContext = createContext<PermissionStore | null>(null)
