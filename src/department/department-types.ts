import { z } from 'zod'

const optionalText = z
  .string()
  .nullish()
  .transform((value) => value ?? null)
const optionalCount = z
  .number()
  .int()
  .nonnegative()
  .nullish()
  .transform((value) => value ?? null)

/** 서버가 주는 부서 한 줄. 목록의 순서가 화면의 순서이며 `parentId`가 null이면 최상위다 */
export const departmentSchema = z.object({
  id: z.string(),
  parentId: optionalText,
  name: z.string(),
  active: z.boolean(),
  memberCount: optionalCount,
  leader: optionalText,
})

export const departmentListSchema = z.array(departmentSchema)

export type Department = z.infer<typeof departmentSchema>

/** 등록, 수정 요청. 새 부서의 `parentId`가 null이면 최상위다 */
export interface CreateDepartmentInput {
  name: string
  parentId: string | null
}

export interface UpdateDepartmentInput {
  name: string
}
