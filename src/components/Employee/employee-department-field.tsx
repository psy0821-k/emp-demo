import { translateLabel } from '../../i18n/translate-label'
import { SelectField } from '../Form/select-field'
import { useEmployeeText } from '../../locales/employee-text'
import type { EmployeeDepartmentFieldProps } from './employee-department-field-props'

/** 소속 부서 입력칸(선택 팝업을 쓰지 않는 경우): 부서 목록에서 고르는 선택 상자 */
export function EmployeeDepartmentField({ field, form, error, options }: EmployeeDepartmentFieldProps) {
  const text = useEmployeeText()
  return (
    <SelectField
      label={translateLabel(field.label)}
      options={[...options]}
      placeholder={text('choose')}
      error={error}
      {...form.register(field.key)}
    />
  )
}
