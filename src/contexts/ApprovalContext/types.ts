import type { HttpClient } from '../../api/types'
import type { APPROVAL_PATHS } from '../../approval/approval-config'

export interface ApprovalConnection {
  client: HttpClient
  paths?: Partial<Record<keyof typeof APPROVAL_PATHS, string>> | undefined
}
