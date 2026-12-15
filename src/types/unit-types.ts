import { z } from 'zod'

/** 서버가 주는 단위 한 줄(개, 박스, kg 등). 목록의 순서가 화면의 순서다 */
export const unitSchema = z.object({
  id: z.string(),
  name: z.string(),
  active: z.boolean(),
})

export const unitListSchema = z.array(unitSchema)

export type Unit = z.infer<typeof unitSchema>
