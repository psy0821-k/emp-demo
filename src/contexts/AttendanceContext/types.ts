import type { HttpClient } from '../../types/api-types'

export interface AttendanceConnection {
  client: HttpClient
  basePath?: string | undefined
}
