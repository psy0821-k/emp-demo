import type { ReactNode } from 'react'
import { httpClient } from '../../api/http-client-instance'
import { CertificateClientContext } from '../../contexts/CertificateContext'

const connection = { client: httpClient }

export function CertificateProvider({ children }: { children: ReactNode }) {
  return <CertificateClientContext.Provider value={connection}>{children}</CertificateClientContext.Provider>
}
