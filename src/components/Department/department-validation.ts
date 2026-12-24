import type { DepartmentTextKey } from '../../locales/department-text-keys'
import { lengthOf } from '../../utils/text-rules'

export const NAME_MAX_LENGTH = 30

/** 부서 이름의 형식을 검사한다. 문제가 없으면 undefined. 서버 검증을 대신하지 않는다 */
export function validateDepartmentName(name: string): DepartmentTextKey | undefined {
  const trimmed = name.trim()
  if (trimmed === '') return 'nameRequired'
  return lengthOf(trimmed) > NAME_MAX_LENGTH ? 'nameTooLong' : undefined
}
