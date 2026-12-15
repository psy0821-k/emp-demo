import type { HttpClient } from '../../api/types'

export interface CertificateConnection {
  client: HttpClient
  basePath?: string | undefined
}
