import { createContext, useContext } from 'react'
import type { AttendanceConnection } from './attendance-config'

/** 근태 화면이 쓰는 API 클라이언트와 서버 경로 */
export const AttendanceClientContext = createContext<AttendanceConnection | null>(null)

export function useAttendanceConnection(): AttendanceConnection {
  const connection = useContext(AttendanceClientContext)
  if (connection === null) throw new Error('근태 화면은 AttendanceClientContext.Provider 안에서 써야 합니다.')
  return connection
}
