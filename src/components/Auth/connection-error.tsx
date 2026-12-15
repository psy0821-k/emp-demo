import { FormAlert } from '../Form/form-alert'
import { useAuthText } from '../../locales/auth-text'

/** 서버에 닿지 못해 로그인 상태를 확인하지 못했을 때의 화면 */
export function ConnectionError({ onRetry }: { onRetry: () => void }) {
  const text = useAuthText()
  return (
    <>
      <FormAlert message={text('connectionFailed')} />
      <button type="button" onClick={onRetry}>
        {text('retry')}
      </button>
    </>
  )
}
