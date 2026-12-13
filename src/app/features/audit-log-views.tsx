import type { ReactNode } from 'react'
import { httpClient } from '../../api/http-client-instance'
import { AuditLogClientContext } from '../../audit-log/audit-log-context'

const connection = { client: httpClient }

export function AuditLogProvider({ children }: { children: ReactNode }) {
  return <AuditLogClientContext.Provider value={connection}>{children}</AuditLogClientContext.Provider>
}
