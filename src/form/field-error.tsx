interface FieldErrorProps {
  id: string
  message?: string | undefined
}

/** 입력칸 아래의 오류 문구. 스크린 리더가 바로 읽는다 */
export function FieldError({ id, message }: FieldErrorProps) {
  if (message === undefined) return null
  return (
    <p id={id} role="alert" className="emp-field-error">
      {message}
    </p>
  )
}
