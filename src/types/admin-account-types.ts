import { z } from 'zod'
import { isSafeId } from '../api/safe-id'

/** 요청 경로에 들어가는 계정 번호의 형식. 맞지 않으면 요청하지 않고 실패한다 */
export function assertValidAccountId(id: string): void {
  if (!isSafeId(id)) throw new Error('계정 번호 형식이 올바르지 않습니다.')
}

export const roleSchema = z.object({ id: z.string(), name: z.string() })

/** 서버가 내려 주는 관리자 계정. 모르는 값은 버리고 마지막 로그인이 없으면 null */
export const accountSchema = z.object({
  id: z.string(),
  loginId: z.string(),
  name: z.string(),
  email: z.string(),
  role: roleSchema,
  locked: z.boolean(),
  /** 연결한 직원. 없으면 빈 글자 */
  employeeId: z.string().default(''),
  lastLoginAt: z
    .string()
    .nullish()
    .transform((value) => value ?? null),
})

const total = z.number().int().nonnegative()

export const roleListSchema = z.array(roleSchema)
export const employeeOptionListSchema = z.array(z.object({ id: z.string(), name: z.string(), departmentName: z.string() }))
export const accountPageSchema = z.object({ items: z.array(accountSchema), total })

/** 로그인 이력 한 줄. 사유가 없으면 null */
export const loginRecordSchema = z.object({
  at: z.string(),
  ip: z.string(),
  success: z.boolean(),
  reason: z
    .string()
    .nullish()
    .transform((value) => value ?? null),
})
export const loginHistoryPageSchema = z.object({ items: z.array(loginRecordSchema), total })

export type Role = z.infer<typeof roleSchema>
export type Account = z.infer<typeof accountSchema>
export type AccountPage = z.infer<typeof accountPageSchema>
export type LoginRecord = z.infer<typeof loginRecordSchema>
export type LoginHistoryPage = z.infer<typeof loginHistoryPageSchema>

/** 등록과 수정에 보내는 값. 수정에서는 아이디를 보내지 않는다 */
export interface AccountInput {
  loginId: string
  name: string
  email: string
  roleId: string
  /** 빈 글자면 직원을 연결하지 않는다 */
  employeeId: string
}

/** 행 안의 작업(잠금, 비밀번호 초기화)이 받는 값 */
export interface AccountActionProps {
  account: Account
  /** 작업이 끝났을 때 알릴 문구와 함께 부른다(목록을 다시 받는 데 쓴다) */
  onChanged: (message: string) => void
}
