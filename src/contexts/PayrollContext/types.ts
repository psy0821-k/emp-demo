import type { HttpClient } from '../../types/api-types'

export interface PayrollConnection {
  client: HttpClient
  basePath?: string | undefined
}
