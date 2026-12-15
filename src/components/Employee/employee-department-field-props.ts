import type { UseFormReturn } from 'react-hook-form'
import type { EmployeeField, EmployeeFieldOption } from '../../types/employee-field-types'
import type { EmployeeValues } from '../../types/employee-types'

/** 소속 부서 입력칸이 받는 값. 선택 상자와 선택 팝업이 같은 모양을 쓴다 */
export interface EmployeeDepartmentFieldProps {
  field: EmployeeField
  form: UseFormReturn<EmployeeValues, unknown, EmployeeValues>
  /** 입력칸 아래에 보일 오류 문구 */
  error: string | undefined
  /** 고를 수 있는 사용 중인 부서. 고치는 직원의 지금 부서는 폐지됐어도 들어 있다 */
  options: readonly EmployeeFieldOption[]
}
