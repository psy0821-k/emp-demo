import { z } from 'zod'
import type { HttpClient } from '../api/types'
import { isSafeId, SUPPLY_PATH } from './supply-config'

const optionsSchema = z.object({
  departments: z.array(z.object({ id: z.string(), name: z.string() })),
  items: z.array(z.object({ id: z.string(), name: z.string(), available: z.number() })),
})
const requestSchema = z.object({
  id: z.string(),
  departmentName: z.string(),
  itemName: z.string(),
  quantity: z.number(),
  note: z.string(),
  requesterName: z.string(),
  requestedAt: z.string(),
  status: z.enum(['requested', 'issued', 'rejected']),
  reason: z.string(),
})
const listSchema = z.object({ items: z.array(requestSchema), totalCount: z.number() })
const usageSchema = z.object({
  month: z.string(),
  items: z.array(z.object({ departmentName: z.string(), itemName: z.string(), quantity: z.number() })),
})

export interface SupplyValues {
  departmentId: string
  itemId: string
  quantity: number
  note: string
}

function segment(id: string): string {
  if (!isSafeId(id)) throw new Error('id 형식이 올바르지 않습니다.')
  return encodeURIComponent(id)
}

/** 부서의 물품 요청과 지급. 재고 수량은 서버가 계산한다 */
export function createSupplyApi(client: HttpClient) {
  return {
    async options(signal?: AbortSignal) {
      return optionsSchema.parse(await client.get(`${SUPPLY_PATH}/options`, { signal }))
    },
    async list(signal?: AbortSignal) {
      return listSchema.parse(await client.get(SUPPLY_PATH, { signal }))
    },
    async usage(month: string, signal?: AbortSignal) {
      return usageSchema.parse(await client.get(`${SUPPLY_PATH}/usage`, { query: { month }, signal }))
    },
    async request(values: SupplyValues) {
      await client.post(SUPPLY_PATH, values)
    },
    async issue(id: string) {
      await client.post(`${SUPPLY_PATH}/${segment(id)}/issue`)
    },
    async reject(id: string, reason: string) {
      await client.post(`${SUPPLY_PATH}/${segment(id)}/reject`, { reason: reason.trim() })
    },
  }
}
