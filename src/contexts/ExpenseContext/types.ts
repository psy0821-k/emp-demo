import type { HttpClient } from '../../types/api-types'

export interface ExpenseConnection {
  client: HttpClient
  basePath?: string | undefined
}
