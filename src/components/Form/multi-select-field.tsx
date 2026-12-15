import { FieldError } from './field-error'
import type { FieldOption } from '../../types/field-types'
import { useFieldIds } from '../../hooks/useFieldIds'

interface MultiSelectFieldProps {
  label: string
  name: string
  options: FieldOption[]
  error?: string | undefined
  /** 제어 방식: 선택한 값과 바뀔 때 부를 함수 */
  value?: string[] | undefined
  onChange?: ((next: string[]) => void) | undefined
  /** 비제어 방식: 처음 선택할 값(일반 form) */
  defaultValue?: string[] | undefined
}

/** 여러 개를 고르는 체크박스 묶음 */
export function MultiSelectField({ label, name, options, error, value, onChange, defaultValue }: MultiSelectFieldProps) {
  const { errorId, controlProps } = useFieldIds(error)
  const toggle = (optionValue: string, checked: boolean) => {
    if (value === undefined || onChange === undefined) return
    onChange(checked ? [...value, optionValue] : value.filter((item) => item !== optionValue))
  }
  return (
    <fieldset aria-invalid={controlProps['aria-invalid']} aria-describedby={controlProps['aria-describedby']}>
      <legend>{label}</legend>
      {options.map((option) => (
        <label key={option.value}>
          <input
            type="checkbox"
            name={name}
            value={option.value}
            {...(value === undefined
              ? { defaultChecked: defaultValue?.includes(option.value) ?? false }
              : { checked: value.includes(option.value), onChange: (event) => toggle(option.value, event.target.checked) })}
          />
          {option.label}
        </label>
      ))}
      <FieldError id={errorId} message={error} />
    </fieldset>
  )
}
