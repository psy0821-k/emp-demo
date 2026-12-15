import { z } from 'zod'
import type { HttpClient, QueryParams } from '../types/api-types'
import { partnerPath } from '../configs/partner-config'
import type { PartnerApiOptions } from '../configs/partner-config'
import { PARTNER_FIELDS } from '../types/partner-field-types'
import { toRequestBody } from '../utils/partner-schema'
import { partnerPageSchema, partnerSchema } from '../types/partner-types'
import type { PartnerValues } from '../types/partner-types'

const businessStatusSchema = z.object({
  status: z.enum(['active', 'suspended', 'closed', 'unknown']),
  /** 목 서버의 시험 응답인지 */
  isSample: z.boolean().optional(),
})

/** 거래처 조회, 등록, 수정, 사용 여부 변경. 응답은 검증하고 모양이 다르면 실패한다 */
export function createPartnerApi(client: HttpClient, options: PartnerApiOptions = {}) {
  const { basePath } = options
  return {
    async list(query: QueryParams, signal?: AbortSignal) {
      return partnerPageSchema.parse(await client.get(partnerPath(basePath), { query, signal }))
    },
    async get(id: string, signal?: AbortSignal) {
      return partnerSchema.parse(await client.get(partnerPath(basePath, id), { signal }))
    },
    /** 요청에는 항목 정의에 있는 값만 담는다. 거래처 코드는 서버가 정해 응답으로 돌려준다 */
    async create(values: PartnerValues) {
      return partnerSchema.parse(await client.post(partnerPath(basePath), toRequestBody(PARTNER_FIELDS, values)))
    },
    async update(id: string, values: PartnerValues) {
      return partnerSchema.parse(await client.put(partnerPath(basePath, id), toRequestBody(PARTNER_FIELDS, values)))
    },
    /** 사업자등록번호(숫자 10자리)의 영업 상태 */
    async businessStatus(number: string, signal?: AbortSignal) {
      return businessStatusSchema.parse(await client.get(`${partnerPath(basePath)}/business-status`, { query: { number }, signal }))
    },
    /** 폐지하거나 다시 사용한다. 지우지 않고 사용 여부만 바꾼다 */
    async setActive(id: string, active: boolean) {
      return partnerSchema.parse(await client.put(partnerPath(basePath, id, 'active'), { active }))
    },
  }
}
