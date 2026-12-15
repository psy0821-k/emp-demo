import { useFormText } from '../../locales/form-text'

interface SubmitButtonProps {
  isPending: boolean
  children: string
}

/** 제출 중에는 누를 수 없고 처리 중임을 알린다 */
export function SubmitButton({ isPending, children }: SubmitButtonProps) {
  const text = useFormText()
  return (
    <button type="submit" disabled={isPending} aria-busy={isPending}>
      {isPending ? text('pending') : children}
    </button>
  )
}
