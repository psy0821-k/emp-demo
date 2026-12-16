import { PasswordChangeForm } from '../../components/Auth'
import { useAuthText } from '../../locales/auth-text'
import { PageHeader } from '../Header'

/** 로그인한 사용자가 본인 비밀번호를 바꾸는 화면 */
export function PasswordChangePage() {
  const text = useAuthText()
  return (
    <section aria-labelledby="password-title">
      <PageHeader titleId="password-title" title={text('passwordPageTitle')} />
      <div className="emp-panel">
        <p>{text('passwordGuide')}</p>
        <PasswordChangeForm />
      </div>
    </section>
  )
}
