import { createContext, useContext } from 'react'
import type { MaintenanceConnection } from './maintenance-config'

/** 유지보수 화면이 쓰는 API 클라이언트 */
export const MaintenanceClientContext = createContext<MaintenanceConnection | null>(null)

export function useMaintenanceConnection(): MaintenanceConnection {
  const connection = useContext(MaintenanceClientContext)
  if (connection === null) throw new Error('유지보수 화면은 MaintenanceClientContext.Provider 안에서 써야 합니다.')
  return connection
}
