import { createContext, useContext } from 'react'
import type { CertificateConnection } from './certificate-config'

/** 증명서 화면이 쓰는 API 클라이언트와 서버 경로 */
export const CertificateClientContext = createContext<CertificateConnection | null>(null)

export function useCertificateConnection(): CertificateConnection {
  const connection = useContext(CertificateClientContext)
  if (connection === null) throw new Error('증명서 화면은 CertificateClientContext.Provider 안에서 써야 합니다.')
  return connection
}
