import type { HttpClient } from '../../api/types'

export interface ExpenseConnection {
  client: HttpClient
  basePath?: string | undefined
}
