import { z } from 'zod'
import type { EmployeeField } from '../employee/employee-fields'

/** 서버가 정하는 재직 상태. 목록에서 거를 때도 이 값을 쓴다 */
export const EMPLOYEE_STATUSES = ['active', 'left'] as const
export type EmployeeStatus = (typeof EMPLOYEE_STATUSES)[number]

const optionalText = z
  .string()
  .nullish()
  .transform((value) => value ?? null)

/**
 * 서버가 주는 직원 한 명. 서버가 정하는 값(사번, 상태, 퇴사일, 퇴사 사유)은 검증하고,
 * 항목 정의(`employee-fields.ts`)에 더한 항목은 같은 이름으로 그대로 받는다.
 */
export const employeeSchema = z.looseObject({
  id: z.string(),
  employeeNo: z.string(),
  status: z.enum(EMPLOYEE_STATUSES),
  leftAt: optionalText,
  leaveReason: optionalText,
})

export type Employee = z.infer<typeof employeeSchema>

/** 목록 응답. `totalCount`는 조건에 맞는 전체 인원이다 */
export const employeePageSchema = z.object({
  items: z.array(employeeSchema),
  totalCount: z.number().int().nonnegative(),
})

/** 등록, 수정 폼의 값. 항목 정의의 `key`마다 문자열 하나다 */
export type EmployeeValues = Record<string, string>

/** 응답의 항목 값을 화면에 보일 글자로 바꾼다. 문자열이나 숫자가 아니면 빈 글자다 */
export function readText(employee: Employee, key: string): string {
  const value = employee[key]
  if (typeof value === 'string') return value
  if (typeof value === 'number') return String(value)
  return ''
}

/** 표와 상세에 보일 값. `displayKey`가 있으면 그 값을 우선하고 없거나 비어 있으면 원래 값을 쓴다 */
export function displayText(employee: Employee, field: EmployeeField): string {
  const shown = field.displayKey === undefined ? '' : readText(employee, field.displayKey)
  return shown === '' ? readText(employee, field.key) : shown
}
