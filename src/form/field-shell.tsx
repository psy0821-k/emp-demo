import type { ReactNode } from 'react'
import { FieldError } from './field-error'

interface FieldShellProps {
  label: string
  controlId: string
  errorId: string
  error?: string | undefined
  children: ReactNode
}

/** 라벨, 입력칸, 오류 문구의 배치 */
export function FieldShell({ label, controlId, errorId, error, children }: FieldShellProps) {
  return (
    <div>
      <label htmlFor={controlId}>{label}</label>
      {children}
      <FieldError id={errorId} message={error} />
    </div>
  )
}
