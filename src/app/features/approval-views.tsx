import type { ReactNode } from 'react'
import { httpClient } from '../../api/http-client-instance'
import { ApprovalClientContext } from '../../approval/approval-context'

const connection = { client: httpClient }

export function ApprovalProvider({ children }: { children: ReactNode }) {
  return <ApprovalClientContext.Provider value={connection}>{children}</ApprovalClientContext.Provider>
}
