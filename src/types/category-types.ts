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

/** 서버가 주는 분류 한 줄. 목록의 순서가 화면의 순서이며 `parentId`가 null이면 최상위다 */
export const categorySchema = z.object({
  id: z.string(),
  parentId: optionalText,
  name: z.string(),
  active: z.boolean(),
  itemCount: optionalCount,
})

export const categoryListSchema = z.array(categorySchema)

export type Category = z.infer<typeof categorySchema>

/** 등록 요청. 새 분류의 `parentId`가 null이면 최상위다 */
export interface CreateCategoryInput {
  name: string
  parentId: string | null
}

export interface UpdateCategoryInput {
  name: string
}
