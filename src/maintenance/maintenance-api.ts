import { z } from 'zod'
import type { HttpClient } from '../api/types'
import { isSafeId, MAINTENANCE_PATH } from './maintenance-config'

const choiceSchema = z.object({ id: z.string(), name: z.string() })
const optionsSchema = z.object({ assets: z.array(choiceSchema), employees: z.array(choiceSchema) })
const requestSchema = z.object({
  id: z.string(),
  assetNumber: z.string(),
  assetName: z.string(),
  symptom: z.string(),
  reporterName: z.string(),
  reportedAt: z.string(),
  status: z.enum(['reported', 'assigned', 'done']),
  workerName: z.string(),
  dueDate: z.string(),
  instruction: z.string(),
  result: z.string(),
  doneAt: z.string(),
})
const planSchema = z.object({
  id: z.string(),
  assetNumber: z.string(),
  assetName: z.string(),
  title: z.string(),
  intervalMonths: z.number(),
  nextDate: z.string(),
  isOverdue: z.boolean(),
  logs: z.array(z.object({ date: z.string(), note: z.string() })),
})
const requestListSchema = z.object({ items: z.array(requestSchema), totalCount: z.number() })
const planListSchema = z.object({ items: z.array(planSchema), totalCount: z.number() })

export type MaintenanceOptions = z.infer<typeof optionsSchema>
export type RepairRequest = z.infer<typeof requestSchema>

export interface WorkOrder {
  workerId: string
  dueDate: string
  instruction: string
}

export interface PlanValues {
  assetId: string
  title: string
  intervalMonths: number
  nextDate: string
}

function segment(id: string): string {
  if (!isSafeId(id)) throw new Error('id 형식이 올바르지 않습니다.')
  return encodeURIComponent(id)
}

/** 고장 접수, 작업 지시, 정기 점검. 응답은 검증해 모양이 다르면 실패한다 */
export function createMaintenanceApi(client: HttpClient) {
  const requests = `${MAINTENANCE_PATH}/requests`
  const plans = `${MAINTENANCE_PATH}/plans`
  return {
    async options(signal?: AbortSignal) {
      return optionsSchema.parse(await client.get(`${MAINTENANCE_PATH}/options`, { signal }))
    },
    async requests(signal?: AbortSignal) {
      return requestListSchema.parse(await client.get(requests, { signal }))
    },
    async report(assetId: string, symptom: string) {
      await client.post(requests, { assetId, symptom: symptom.trim() })
    },
    async assign(id: string, order: WorkOrder) {
      await client.post(`${requests}/${segment(id)}/assign`, order)
    },
    async complete(id: string, result: string) {
      await client.post(`${requests}/${segment(id)}/complete`, { result: result.trim() })
    },
    async plans(signal?: AbortSignal) {
      return planListSchema.parse(await client.get(plans, { signal }))
    },
    async addPlan(values: PlanValues) {
      await client.post(plans, values)
    },
    async completePlan(id: string, note: string) {
      await client.post(`${plans}/${segment(id)}/complete`, { note: note.trim() })
    },
    async removePlan(id: string) {
      await client.delete(`${plans}/${segment(id)}`)
    },
  }
}
