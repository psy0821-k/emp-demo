import { z } from 'zod'
import type { HttpClient } from '../types/api-types'
import { CERTIFICATE_PATH } from '../configs/certificate-config'
import type { CertificateConnection } from '../contexts/CertificateContext'

export const CERTIFICATE_TYPES = ['employment', 'career'] as const
export type CertificateType = (typeof CERTIFICATE_TYPES)[number]

const certificateSchema = z.object({
  id: z.string(),
  number: z.string(),
  type: z.enum(CERTIFICATE_TYPES),
  employeeName: z.string(),
  departmentName: z.string(),
  position: z.string(),
  joinedAt: z.string(),
  leftAt: z.string().nullable(),
  purpose: z.string(),
  issuedAt: z.string(),
  companyName: z.string(),
})
const listSchema = z.object({ items: z.array(certificateSchema), totalCount: z.number() })
const employeeListSchema = z.array(z.object({ id: z.string(), name: z.string(), isActive: z.boolean() }))

export type Certificate = z.infer<typeof certificateSchema>

export interface CertificateRequest {
  employeeId: string
  type: CertificateType
  purpose: string
}

/** 증명서. 발급 번호와 내용은 서버가 정하며, 응답은 검증해 모양이 다르면 실패한다 */
export function createCertificateApi(client: HttpClient, connection: Pick<CertificateConnection, 'basePath'> = {}) {
  const root = (connection.basePath ?? CERTIFICATE_PATH).replace(/\/+$/, '')
  return {
    async employees(signal?: AbortSignal) {
      return employeeListSchema.parse(await client.get(`${root}/employees`, { signal }))
    },
    async list(signal?: AbortSignal) {
      return listSchema.parse(await client.get(root, { signal }))
    },
    async issue(request: CertificateRequest) {
      return certificateSchema.parse(await client.post(root, { ...request, purpose: request.purpose.trim() }))
    },
  }
}
