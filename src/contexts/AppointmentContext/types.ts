import type { HttpClient } from '../../types/api-types'

export interface AppointmentConnection {
  client: HttpClient
  basePath?: string | undefined
}
