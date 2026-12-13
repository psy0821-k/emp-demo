import { createContext, useContext } from 'react'
import type { AppointmentConnection } from './appointment-config'

/** 발령 화면이 쓰는 API 클라이언트와 서버 경로 */
export const AppointmentClientContext = createContext<AppointmentConnection | null>(null)

export function useAppointmentConnection(): AppointmentConnection {
  const connection = useContext(AppointmentClientContext)
  if (connection === null) throw new Error('발령 화면은 AppointmentClientContext.Provider 안에서 써야 합니다.')
  return connection
}
