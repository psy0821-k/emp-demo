import { z } from 'zod'
import type { HttpClient } from '../types/api-types'
import { TRAINING_PATH } from '../configs/training-config'
import { segment } from '../api/safe-id'

const enrollmentSchema = z.object({
  id: z.string(),
  employeeName: z.string(),
  status: z.enum(['pending', 'confirmed', 'rejected', 'completed']),
})
const courseSchema = z.object({
  id: z.string(),
  title: z.string(),
  /** 교육 내용 설명. 설명을 주지 않는 서버는 빈 글자로 본다 */
  description: z.string().default(''),
  date: z.string(),
  capacity: z.number(),
  takenSeats: z.number(),
  required: z.boolean(),
  approval: z.enum(['auto', 'manager']),
  enrollments: z.array(enrollmentSchema),
})
const courseListSchema = z.object({ items: z.array(courseSchema), totalCount: z.number() })
const optionsSchema = z.object({ employees: z.array(z.object({ id: z.string(), name: z.string() })) })
const missingSchema = z.object({
  items: z.array(z.object({ employeeId: z.string(), employeeName: z.string(), courseTitles: z.array(z.string()) })),
  totalCount: z.number(),
})

export type Course = z.infer<typeof courseSchema>
export type EnrollmentAction = 'approve' | 'reject' | 'complete'

export interface CourseValues {
  title: string
  description: string
  date: string
  capacity: number
  required: boolean
  approval: Course['approval']
}

/** 교육 과정과 신청. 응답은 검증해 모양이 다르면 실패한다 */
export function createTrainingApi(client: HttpClient) {
  return {
    async options(signal?: AbortSignal) {
      return optionsSchema.parse(await client.get(`${TRAINING_PATH}/options`, { signal }))
    },
    async courses(signal?: AbortSignal) {
      return courseListSchema.parse(await client.get(TRAINING_PATH, { signal }))
    },
    async missing(signal?: AbortSignal) {
      return missingSchema.parse(await client.get(`${TRAINING_PATH}/missing`, { signal }))
    },
    async addCourse(values: CourseValues) {
      await client.post(TRAINING_PATH, values)
    },
    async enroll(courseId: string, employeeId: string) {
      await client.post(`${TRAINING_PATH}/${segment(courseId)}/enrollments`, { employeeId })
    },
    async decide(courseId: string, enrollmentId: string, action: EnrollmentAction) {
      await client.post(`${TRAINING_PATH}/${segment(courseId)}/enrollments/${segment(enrollmentId)}/${action}`, {})
    },
  }
}
