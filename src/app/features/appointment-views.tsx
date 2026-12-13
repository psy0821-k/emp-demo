import type { ReactNode } from 'react'
import { httpClient } from '../../api/http-client-instance'
import { APPOINTMENT_ROUTE } from '../../appointment/appointment-config'
import { AppointmentClientContext } from '../../appointment/appointment-context'
import { AppointmentPage } from '../../appointment/appointment-page'
import { useCanEdit } from './use-can-edit'

const connection = { client: httpClient }

export function AppointmentProvider({ children }: { children: ReactNode }) {
  return <AppointmentClientContext.Provider value={connection}>{children}</AppointmentClientContext.Provider>
}

// 등록과 취소는 수정 권한이 있을 때만 보인다(서버가 최종으로 검증한다)
export function AppointmentRoute() {
  return <AppointmentPage canEdit={useCanEdit(APPOINTMENT_ROUTE)} />
}
