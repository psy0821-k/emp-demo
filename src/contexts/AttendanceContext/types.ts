import type { HttpClient } from '../../api/types'

export interface AttendanceConnection {
  client: HttpClient
  basePath?: string | undefined
}
