import { useAdminAccountText } from '../../locales/admin-account-text'
import { LoginHistory } from './login-history'

/** 행의 로그인 이력 보기 버튼. 열려 있는지를 `aria-expanded`로 알린다 */
export function HistoryButton({ isOpen, onToggle }: { isOpen: boolean; onToggle: () => void }) {
  const text = useAdminAccountText()
  return (
    <button type="button" aria-expanded={isOpen} onClick={onToggle}>
      {text('history')}
    </button>
  )
}

/** 선택한 계정의 로그인 이력 */
export function HistoryPanel({ accountId }: { accountId: string }) {
  return <LoginHistory accountId={accountId} />
}
