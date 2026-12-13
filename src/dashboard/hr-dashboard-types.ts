import { z } from 'zod'

const countSchema = z.number().int().nonnegative()
const periodCountSchema = z.object({ current: countSchema, previous: countSchema })

/**
 * 인사 현황 집계 응답(GET /dashboard/hr). 서버가 집계한 값이며 계약과 다르면 오류로 다룬다(0으로 바꾸지 않는다).
 * `activeDepartments`, `headcountByDepartment`는 부서 항목을 보일 때만 쓰므로 선택이다.
 * 서버가 월별로 줄 때는 `period`와 `trend.labels`만 바꾸면 된다.
 */
export const hrDashboardSchema = z
  .object({
    asOf: z.string(),
    period: z.object({ current: z.string(), previous: z.string() }),
    headcount: countSchema,
    joined: periodCountSchema,
    left: periodCountSchema,
    activeDepartments: countSchema.optional(),
    headcountByDepartment: z.array(z.object({ name: z.string(), count: countSchema })).optional(),
    trend: z.object({ labels: z.array(z.string()), joined: z.array(countSchema), left: z.array(countSchema) }),
  })
  .refine(({ trend }) => trend.joined.length === trend.labels.length && trend.left.length === trend.labels.length, {
    message: 'trend 배열의 길이가 라벨 수와 같아야 한다',
  })

export type HrDashboard = z.infer<typeof hrDashboardSchema>
