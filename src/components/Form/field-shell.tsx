import type { ReactNode } from 'react'
import { FieldError } from './field-error'

interface FieldShellProps {
  label: string
  controlId: string
  errorId: string
  error?: string | undefined
  /** 입력칸 안쪽에 요소(예: 비밀번호 보기 아이콘)를 겹쳐 놓을 때 true */
  isInset?: boolean | undefined
  children: ReactNode
}

/** 라벨, 입력칸, 오류 문구의 배치 */
export function FieldShell({ label, controlId, errorId, error, isInset = false, children }: FieldShellProps) {
  return (
    <div className="emp-field">
      <label htmlFor={controlId}>{label}</label>
      <div className={isInset ? 'emp-field-control emp-field-control--inset' : 'emp-field-control'}>{children}</div>
      <FieldError id={errorId} message={error} />
    </div>
  )
}
