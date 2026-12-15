import type { HttpClient } from '../../types/api-types'

export interface CertificateConnection {
  client: HttpClient
  basePath?: string | undefined
}
