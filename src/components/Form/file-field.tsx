import type { ComponentProps } from 'react'
import { FieldShell } from './field-shell'
import { useFieldIds } from '../../hooks/useFieldIds'

interface FileFieldProps extends Omit<ComponentProps<'input'>, 'id' | 'type' | 'value' | 'defaultValue'> {
  label: string
  error?: string | undefined
}

/** 파일 한 개를 고르는 칸. 확장자와 크기 검사는 스키마가 하고 accept는 선택창의 안내다 */
export function FileField({ label, error, ...inputProps }: FileFieldProps) {
  const { errorId, controlProps } = useFieldIds(error)
  return (
    <FieldShell label={label} controlId={controlProps.id} errorId={errorId} error={error}>
      <input {...inputProps} {...controlProps} type="file" />
    </FieldShell>
  )
}
