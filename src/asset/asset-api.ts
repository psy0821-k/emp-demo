import { z } from 'zod'
import type { HttpClient } from '../api/types'
import { ASSET_AUDIT_PATH, ASSET_PATH, isSafeId } from './asset-config'

export const ASSET_CATEGORIES = ['medical', 'it', 'furniture', 'supply', 'other'] as const
/** 화면에서 바꿀 수 있는 상태. 폐기는 따로 처리한다 */
export const EDITABLE_STATUSES = ['active', 'broken', 'lost'] as const
export const ASSET_STATUSES = [...EDITABLE_STATUSES, 'disposed'] as const
export const AUDIT_RESULTS = ['unchecked', 'ok', 'broken', 'lost'] as const

const assetSchema = z.object({
  id: z.string(),
  number: z.string(),
  name: z.string(),
  category: z.enum(ASSET_CATEGORIES),
  departmentId: z.string(),
  departmentName: z.string(),
  location: z.string(),
  managerId: z.string(),
  managerName: z.string(),
  purchasedAt: z.string(),
  memo: z.string(),
  status: z.enum(ASSET_STATUSES),
  moves: z.array(z.object({ date: z.string(), from: z.string(), to: z.string() })),
})
const assetListSchema = z.object({ items: z.array(assetSchema), totalCount: z.number() })
const choiceSchema = z.object({ id: z.string(), name: z.string() })
const optionsSchema = z.object({ departments: z.array(choiceSchema), employees: z.array(choiceSchema) })
const auditSchema = z.object({
  id: z.string(),
  title: z.string(),
  startedAt: z.string(),
  closedAt: z.string().nullable(),
  entries: z.array(
    z.object({ assetId: z.string(), number: z.string(), name: z.string(), place: z.string(), result: z.enum(AUDIT_RESULTS) }),
  ),
})
const auditListSchema = z.object({ items: z.array(auditSchema), totalCount: z.number() })

export type Asset = z.infer<typeof assetSchema>
export type AssetOptions = z.infer<typeof optionsSchema>
export type Audit = z.infer<typeof auditSchema>
export type AuditResult = (typeof AUDIT_RESULTS)[number]

export interface AssetValues {
  name: string
  category: (typeof ASSET_CATEGORIES)[number]
  departmentId: string
  location: string
  managerId: string
  purchasedAt: string
  memo: string
  status: (typeof EDITABLE_STATUSES)[number]
}

/** 새 자산 입력의 처음 값 */
export const EMPTY_ASSET: AssetValues = {
  name: '',
  category: 'medical',
  departmentId: '',
  location: '',
  managerId: '',
  purchasedAt: '',
  memo: '',
  status: 'active',
}

export interface AssetFilter {
  q: string
  category: string
  departmentId: string
  status: string
}

function segment(id: string): string {
  if (!isSafeId(id)) throw new Error('id 형식이 올바르지 않습니다.')
  return encodeURIComponent(id)
}

/** 자산과 실사. 응답은 검증해 모양이 다르면 실패한다 */
export function createAssetApi(client: HttpClient) {
  return {
    async options(signal?: AbortSignal) {
      return optionsSchema.parse(await client.get(`${ASSET_PATH}/options`, { signal }))
    },
    async list(filter: AssetFilter, signal?: AbortSignal) {
      const query = Object.fromEntries(Object.entries(filter).filter(([, value]) => value !== ''))
      return assetListSchema.parse(await client.get(ASSET_PATH, { query, signal }))
    },
    async get(id: string, signal?: AbortSignal) {
      return assetSchema.parse(await client.get(`${ASSET_PATH}/${segment(id)}`, { signal }))
    },
    async create(values: AssetValues) {
      await client.post(ASSET_PATH, values)
    },
    async update(id: string, values: AssetValues) {
      await client.put(`${ASSET_PATH}/${segment(id)}`, values)
    },
    async dispose(id: string) {
      await client.post(`${ASSET_PATH}/${segment(id)}/dispose`)
    },
    async audits(signal?: AbortSignal) {
      return auditListSchema.parse(await client.get(ASSET_AUDIT_PATH, { signal }))
    },
    async startAudit(title: string) {
      await client.post(ASSET_AUDIT_PATH, { title: title.trim() })
    },
    async markAudit(auditId: string, assetId: string, result: AuditResult) {
      await client.post(`${ASSET_AUDIT_PATH}/${segment(auditId)}/entries`, { assetId, result })
    },
    async closeAudit(auditId: string) {
      await client.post(`${ASSET_AUDIT_PATH}/${segment(auditId)}/close`)
    },
  }
}
