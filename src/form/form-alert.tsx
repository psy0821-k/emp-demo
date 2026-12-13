/** 폼 상단의 한 줄 안내 */
export function FormAlert({ message }: { message?: string | undefined }) {
  if (message === undefined) return null
  return <p role="alert">{message}</p>
}
