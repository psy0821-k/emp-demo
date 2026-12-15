import type { ComponentProps } from 'react'
import { FieldShell } from './field-shell'
import { useFieldIds } from '../../hooks/useFieldIds'

interface TextareaFieldProps extends Omit<ComponentProps<'textarea'>, 'id'> {
  label: string
  error?: string | undefined
}

export function TextareaField({ label, error, ...textareaProps }: TextareaFieldProps) {
  const { errorId, controlProps } = useFieldIds(error)
  return (
    <FieldShell label={label} controlId={controlProps.id} errorId={errorId} error={error}>
      <textarea {...textareaProps} {...controlProps} />
    </FieldShell>
  )
}
