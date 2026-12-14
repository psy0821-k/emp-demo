import { useId } from 'react'
import type { ChangeEvent, HTMLInputAutoCompleteAttribute, ReactNode } from 'react'

interface FormFieldProps {
  label: string
  name: string
  value: string
  onChange: (value: string) => void
  type?: 'text' | 'email' | 'tel' | 'password' | undefined
  autoComplete?: HTMLInputAutoCompleteAttribute | undefined
  /** 있으면 입력칸 아래에 오류로 보이고 입력칸과 연결된다 */
  error?: string | undefined
  disabled?: boolean | undefined
  /** 입력칸 옆에 둘 것(비밀번호 보기 전환 등) */
  suffix?: ReactNode
}

/** 라벨, 입력, 오류를 묶은 입력칸. 오류는 `aria-describedby`로 입력칸과 연결한다 */
export function FormField({
  label,
  name,
  value,
  onChange,
  type = 'text',
  autoComplete,
  error,
  disabled,
  suffix,
}: FormFieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className="emp-field">
      <label htmlFor={id}>
        {label}
      </label>
      <div className="emp-field-control">
        <input
          id={id}
          name={name}
          type={type}
          value={value}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-invalid={error === undefined ? undefined : true}
          aria-describedby={error === undefined ? undefined : errorId}
          onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value)}
        />
        {suffix}
      </div>
      {error !== undefined && (
        <p id={errorId} className="emp-field-error">
          {error}
        </p>
      )}
    </div>
  )
}
