import type { ComponentProps, ReactNode } from 'react'
import { FieldShell } from './field-shell'
import { useFieldIds } from '../../hooks/useFieldIds'

export interface TextFieldProps extends Omit<ComponentProps<'input'>, 'id'> {
  label: string
  error?: string | undefined
  /** 입력칸 옆에 붙일 요소(예: 비밀번호 보기 버튼) */
  suffix?: ReactNode | undefined
  /** true면 `suffix`를 입력칸 안쪽 오른쪽 끝에 겹쳐 놓는다 */
  isSuffixInset?: boolean | undefined
}

export function TextField({ label, error, suffix, isSuffixInset = false, ...inputProps }: TextFieldProps) {
  const { errorId, controlProps } = useFieldIds(error)
  return (
    <FieldShell label={label} controlId={controlProps.id} errorId={errorId} error={error} isInset={isSuffixInset}>
      <input {...inputProps} {...controlProps} />
      {suffix}
    </FieldShell>
  )
}
