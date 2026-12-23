import { DEMO_ACCOUNTS } from '../../configs/auth-config'
import { useLoginText } from '../../locales/login-text'

/** 배포본의 체험 계정 안내. 빌드할 때 VITE_DEMO_PASSWORD를 넣은 경우에만 보인다 */
export function DemoHint({ password }: { password: string | undefined }) {
  const text = useLoginText()
  if (!password) return null
  return (
    <aside className="emp-mock-hint" aria-label={text('demoTitle')}>
      <p>
        {text('demoNotice')} <code>{password}</code>
      </p>
      <ul>
        {DEMO_ACCOUNTS.map(({ loginId, label }) => (
          <li key={loginId}>
            <code>{loginId}</code> {text(label)}
          </li>
        ))}
      </ul>
    </aside>
  )
}
