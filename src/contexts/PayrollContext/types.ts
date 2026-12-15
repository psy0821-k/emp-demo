import type { HttpClient } from '../../api/types'

export interface PayrollConnection {
  client: HttpClient
  basePath?: string | undefined
}
