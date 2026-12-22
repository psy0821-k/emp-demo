import { translateLabel } from '../../i18n/translate-label'
import { useQueryClient } from '@tanstack/react-query'
import { useZodForm } from '../../hooks/useZodForm'
import { FormAlert } from '../Form/form-alert'
import { SelectField } from '../Form/select-field'
import { SubmitButton } from '../Form/submit-button'
import { TextField } from '../Form/text-field'
import { EmployeeDepartmentField } from './employee-department-field'
import { EMPLOYEE_FIELDS } from '../../types/employee-field-types'
import type { EmployeeField, EmployeeFieldOption } from '../../types/employee-field-types'
import { buildEmployeeSchema, initialValues } from '../../utils/employee-schema'
import { useEmployeeText } from '../../locales/employee-text'
import { readText } from '../../types/employee-types'
import type { Employee } from '../../types/employee-types'
import { PhotoField } from './photo-field'
import { useFieldOptions } from '../../hooks/useEmployeeFieldOptions'
import { usePhotoDraft } from '../../hooks/usePhotoDraft'
import { useEmployeeApi } from '../../hooks/useEmployees'
import { EMPLOYEES_KEY } from '../../configs/query-keys'

interface EmployeeFormProps {
  /** 고칠 직원. 없으면 새 직원이다 */
  employee: Employee | null
  /** 저장이 끝났을 때. 저장된 직원을 넘기고, 직원은 저장됐지만 사진만 반영하지 못했으면 photoFailed가 참이다 */
  onSaved: (employee: Employee, result: { photoFailed: boolean }) => void
  onCancel: () => void
}

const INPUT_TYPES = { text: 'text', date: 'date', email: 'email', select: 'text' } as const

/** 고르는 항목의 선택지. 부서, 직급이 이미 폐지됐어도 지금 값은 고를 수 있게 앞에 둔다 */
function withCurrentOption(field: EmployeeField, employee: Employee | null, base: readonly EmployeeFieldOption[]): EmployeeFieldOption[] {
  if (employee === null) return [...base]
  const current = readText(employee, field.key)
  if (current === '' || base.some((option) => option.value === current)) return [...base]
  const label = field.displayKey === undefined ? current : readText(employee, field.displayKey) || current
  return [{ value: current, label }, ...base]
}

/**
 * 직원 등록, 수정 폼. 입력칸, 검증은 항목 정의(`EMPLOYEE_FIELDS`)에서 만든다.
 * 사번은 서버가 정하므로 입력칸이 없고, 고칠 때는 읽기 전용으로만 보인다.
 */
export function EmployeeForm({ employee, onSaved, onCancel }: EmployeeFormProps) {
  const text = useEmployeeText()
  const api = useEmployeeApi()
  const queryClient = useQueryClient()
  const { optionsOf, hasError } = useFieldOptions(EMPLOYEE_FIELDS)
  const photo = usePhotoDraft()
  const { form, submit, formMessage, isSubmitting } = useZodForm({
    schema: buildEmployeeSchema(EMPLOYEE_FIELDS, text),
    defaultValues: initialValues(EMPLOYEE_FIELDS, employee),
    onSubmit: async (values) => {
      const saved = employee === null ? await api.create(values) : await api.update(employee.id, values)
      // 사진은 직원 저장이 성공한 다음에만 반영한다. 사진만 실패해도 직원은 저장된 상태다
      const photoResult = await photo.apply(saved.id)
      await queryClient.invalidateQueries({ queryKey: EMPLOYEES_KEY })
      onSaved(saved, { photoFailed: photoResult === 'failed' })
    },
  })
  const { errors } = form.formState

  return (
    <form className="emp-form emp-panel" onSubmit={submit} noValidate aria-label={text(employee === null ? 'newTitle' : 'editTitle')}>
      <FormAlert message={formMessage} />
      {hasError && <p role="alert">{text('optionsLoadFailed')}</p>}
      {employee !== null && (
        <p>
          {text('employeeNo')}: {employee.employeeNo}
        </p>
      )}
      <PhotoField employee={employee} draft={photo} />
      {EMPLOYEE_FIELDS.map((field) => {
        const error = errors[field.key]?.message
        if (field.source === 'departments') {
          return (
            <EmployeeDepartmentField
              key={field.key}
              field={field}
              form={form}
              error={error}
              options={withCurrentOption(field, employee, optionsOf(field))}
            />
          )
        }
        if (field.kind === 'select') {
          return (
            <SelectField
              key={field.key}
              label={translateLabel(field.label)}
              options={withCurrentOption(field, employee, optionsOf(field))}
              placeholder={text('choose')}
              error={error}
              {...form.register(field.key)}
            />
          )
        }
        return (
          <TextField
            key={field.key}
            label={translateLabel(field.label)}
            type={INPUT_TYPES[field.kind]}
            error={error}
            {...form.register(field.key)}
          />
        )
      })}
      <div className="emp-actions">
        <SubmitButton isPending={isSubmitting}>{text('save')}</SubmitButton>
        <button type="button" onClick={onCancel}>
          {text('cancel')}
        </button>
      </div>
    </form>
  )
}
