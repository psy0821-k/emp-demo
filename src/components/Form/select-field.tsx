import type { ComponentProps } from 'react'
import type { FieldOption } from '../../types/field-types'
import { FieldShell } from './field-shell'
import { useFieldIds } from '../../hooks/useFieldIds'

interface SelectFieldProps extends Omit<ComponentProps<'select'>, 'id'> {
  label: string
  options: FieldOption[]
  /** 지정하면 값이 빈 안내 항목을 맨 앞에 둔다. 필수 선택 검사에 필요하다 */
  placeholder?: string | undefined
  error?: string | undefined
}

export function SelectField({ label, options, placeholder, error, ...selectProps }: SelectFieldProps) {
  const { errorId, controlProps } = useFieldIds(error)
  return (
    <FieldShell label={label} controlId={controlProps.id} errorId={errorId} error={error}>
      <select {...selectProps} {...controlProps}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  )
}
