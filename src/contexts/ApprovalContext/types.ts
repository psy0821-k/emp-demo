import type { HttpClient } from '../../types/api-types'
import type { APPROVAL_PATHS } from '../../configs/approval-config'

export interface ApprovalConnection {
  client: HttpClient
  paths?: Partial<Record<keyof typeof APPROVAL_PATHS, string>> | undefined
}
