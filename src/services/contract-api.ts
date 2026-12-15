import { z } from 'zod'
import type { HttpClient } from '../types/api-types'
import { CONTRACT_PATH } from '../configs/contract-config'
import { segment } from '../api/safe-id'

export const CONTRACT_STATUSES = ['upcoming', 'active', 'expiring', 'expired', 'terminated'] as const

const contractSchema = z.object({
  id: z.string(),
  title: z.string(),
  partnerId: z.string(),
  partnerName: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  amount: z.number(),
  memo: z.string(),
  status: z.enum(CONTRACT_STATUSES),
  fileName: z.string(),
  history: z.array(z.object({ startDate: z.string(), endDate: z.string(), amount: z.number(), renewedAt: z.string() })),
})
const listSchema = z.object({ items: z.array(contractSchema), totalCount: z.number() })
const optionsSchema = z.object({ partners: z.array(z.object({ id: z.string(), name: z.string() })) })
// 내려받기 주소는 파일 내용(data:)만 받는다. 다른 주소는 열지 않는다
const fileSchema = z.object({ fileName: z.string(), dataUrl: z.string().startsWith('data:') })

export type Contract = z.infer<typeof contractSchema>

export interface ContractValues {
  title: string
  partnerId: string
  startDate: string
  endDate: string
  amount: number
  memo: string
}

export const EMPTY_CONTRACT: ContractValues = { title: '', partnerId: '', startDate: '', endDate: '', amount: 0, memo: '' }

/** 계약. 파일 내용은 내려받을 때만 가져온다 */
export function createContractApi(client: HttpClient) {
  const one = (id: string) => `${CONTRACT_PATH}/${segment(id)}`
  return {
    async options(signal?: AbortSignal) {
      return optionsSchema.parse(await client.get(`${CONTRACT_PATH}/options`, { signal }))
    },
    async list(signal?: AbortSignal) {
      return listSchema.parse(await client.get(CONTRACT_PATH, { signal }))
    },
    async detail(id: string, signal?: AbortSignal) {
      return contractSchema.parse(await client.get(one(id), { signal }))
    },
    async add(values: ContractValues) {
      await client.post(CONTRACT_PATH, values)
    },
    async edit(id: string, values: ContractValues) {
      await client.put(one(id), values)
    },
    async renew(id: string, endDate: string, amount: number) {
      await client.post(`${one(id)}/renew`, { endDate, amount })
    },
    async terminate(id: string) {
      await client.post(`${one(id)}/terminate`, {})
    },
    async attach(id: string, file: { fileName: string; dataUrl: string }) {
      await client.put(`${one(id)}/attachment`, file)
    },
    async file(id: string) {
      return fileSchema.parse(await client.get(`${one(id)}/attachment`))
    },
  }
}
