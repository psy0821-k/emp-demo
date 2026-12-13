import { z } from 'zod'

/** 변경 전후 값. 서버가 보이는 형태(분류 이름, 단위 이름 등)로 담아 주며 없으면 빈 값이다 */
const historyValueSchema = z.union([z.string(), z.number(), z.boolean(), z.null()]).optional()

export type HistoryValue = z.infer<typeof historyValueSchema>

/** 바뀐 항목 하나. `field`는 항목 정의의 이름이거나 `active`, `contact` 같은 서버가 정한 이름이다 */
export const historyChangeSchema = z.object({
  field: z.string(),
  before: historyValueSchema,
  after: historyValueSchema,
})

export type HistoryChange = z.infer<typeof historyChangeSchema>

/**
 * 서버가 남긴 변경 이력 한 건. 이력은 서버가 남기며 수정, 삭제할 수 없다.
 * `at`은 시각(ISO 8601), `actor`는 변경한 사람의 표시 이름, `action`은 서버가 정한 작업 이름이다.
 */
export const historyEntrySchema = z.object({
  id: z.string(),
  at: z.string().refine((value) => !Number.isNaN(Date.parse(value))),
  actor: z.string(),
  action: z.string(),
  changes: z.array(historyChangeSchema).default([]),
})

export type HistoryEntry = z.infer<typeof historyEntrySchema>

/** 이력 목록 응답. `totalCount`는 전체 건수다 */
export const historyPageSchema = z.object({
  items: z.array(historyEntrySchema),
  totalCount: z.number().int().nonnegative(),
})
