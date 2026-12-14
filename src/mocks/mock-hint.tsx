import { MOCK_PASSWORD } from './mock-accounts'
import { isMockEnabled, isServerEnabled } from './mock-config'
import { mockStore } from './mock-handler-utils'
import { MOCK_ACCOUNTS } from './mock-roles'

/** 개발 모드의 로그인 화면에만 보이는 시험 계정 안내와 목 데이터 초기화 버튼 */
export function MockHint() {
  if (!isMockEnabled()) return null
  const reset = () => {
    void mockStore.reset().then(() => window.location.reload())
  }
  return (
    <aside className="emp-mock-hint" aria-label="시험 계정">
      {isServerEnabled() ? (
        <p>
          서버 연동 중: 계정은 <code>ADMIN</code>, 비밀번호는 서버의 <code>APP_SEED_ADMIN_PASSWORD</code> 값입니다.
        </p>
      ) : (
        <>
          <p>
            개발 모드 시험 계정(비밀번호는 모두 <code>{MOCK_PASSWORD}</code>)
          </p>
          <ul>
            {MOCK_ACCOUNTS.map(({ loginId, label }) => (
              <li key={loginId}>
                <code>{loginId}</code> {label}
              </li>
            ))}
          </ul>
        </>
      )}
      <button type="button" onClick={reset}>
        목 데이터 초기화
      </button>
    </aside>
  )
}
