import type { ComponentProps } from 'react'
import { FieldError } from './field-error'
import { useFieldIds } from '../../hooks/useFieldIds'

interface CheckboxFieldProps extends Omit<ComponentProps<'input'>, 'id' | 'type'> {
  label: string
  error?: string | undefined
}

export function CheckboxField({ label, error, ...inputProps }: CheckboxFieldProps) {
  const { errorId, controlProps } = useFieldIds(error)
  return (
    <div>
      <input {...inputProps} {...controlProps} type="checkbox" />
      <label htmlFor={controlProps.id}>{label}</label>
      <FieldError id={errorId} message={error} />
    </div>
  )
}
