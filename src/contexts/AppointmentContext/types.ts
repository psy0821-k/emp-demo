import type { HttpClient } from '../../api/types'

export interface AppointmentConnection {
  client: HttpClient
  basePath?: string | undefined
}
