import { z } from 'zod'
import type { HttpClient } from '../types/api-types'
import { APPOINTMENT_PATH } from '../configs/appointment-config'
import type { AppointmentConnection } from '../contexts/AppointmentContext'
import { isSafeId } from '../api/safe-id'

const placementSchema = z.object({ departmentName: z.string(), position: z.string() })
const appointmentSchema = z.object({
  id: z.string(),
  employeeId: z.string(),
  employeeName: z.string(),
  date: z.string(),
  reason: z.string(),
  status: z.enum(['scheduled', 'applied']),
  before: placementSchema,
  after: placementSchema,
})
const listSchema = z.object({ items: z.array(appointmentSchema), totalCount: z.number() })
const choiceSchema = z.object({ id: z.string(), name: z.string() })
const optionsSchema = z.object({
  employees: z.array(choiceSchema.extend({ departmentName: z.string(), position: z.string() })),
  departments: z.array(choiceSchema),
  positions: z.array(choiceSchema),
})

export type AppointmentOptions = z.infer<typeof optionsSchema>

/** 발령 등록 내용. 바꾸지 않는 부서, 직급은 빈 글자다 */
export interface AppointmentValues {
  employeeIds: string[]
  date: string
  departmentId: string
  positionId: string
  reason: string
}

/** 인사 발령. 응답은 검증해 모양이 다르면 실패한다 */
export function createAppointmentApi(client: HttpClient, connection: Pick<AppointmentConnection, 'basePath'> = {}) {
  const root = (connection.basePath ?? APPOINTMENT_PATH).replace(/\/+$/, '')
  return {
    async options(signal?: AbortSignal) {
      return optionsSchema.parse(await client.get(`${root}/options`, { signal }))
    },
    async list(employeeId: string, signal?: AbortSignal) {
      return listSchema.parse(await client.get(root, { query: employeeId === '' ? {} : { employeeId }, signal }))
    },
    async create(values: AppointmentValues) {
      await client.post(root, { ...values, reason: values.reason.trim() })
    },
    async cancel(id: string) {
      if (!isSafeId(id)) throw new Error('id 형식이 올바르지 않습니다.')
      await client.post(`${root}/${encodeURIComponent(id)}/cancel`)
    },
  }
}
