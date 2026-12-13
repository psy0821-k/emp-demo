import type { ComponentProps } from 'react'
import { FieldError } from './field-error'
import type { FieldOption } from './field-option'
import { useFieldIds } from './use-field-ids'

interface RadioGroupFieldProps extends Omit<ComponentProps<'input'>, 'id' | 'type' | 'value'> {
  label: string
  options: FieldOption[]
  error?: string | undefined
}

/** 같은 name의 네이티브 라디오 버튼이라 방향키 이동은 브라우저가 처리한다 */
export function RadioGroupField({ label, options, error, defaultValue, ...inputProps }: RadioGroupFieldProps) {
  const { errorId, controlProps } = useFieldIds(error)
  return (
    <fieldset
      role="radiogroup"
      aria-invalid={controlProps['aria-invalid']}
      aria-describedby={controlProps['aria-describedby']}
    >
      <legend>{label}</legend>
      {options.map((option) => (
        <label key={option.value}>
          <input
            {...inputProps}
            type="radio"
            value={option.value}
            defaultChecked={defaultValue === undefined ? undefined : defaultValue === option.value}
          />
          {option.label}
        </label>
      ))}
      <FieldError id={errorId} message={error} />
    </fieldset>
  )
}
