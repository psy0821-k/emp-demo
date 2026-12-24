/** 비밀번호 변경 서버 경로 */
export const PASSWORD_PATH = '/auth/password'

/** 비밀번호 변경 화면 주소 */
export const PASSWORD_ROUTE = '/account/password'

/** 새 비밀번호의 최소 글자 수. 서버 규칙과 같다 */
export const NEW_PASSWORD_MIN_LENGTH = 8

/** 배포본 체험 계정의 아이디. 서버(DemoAccounts)와 같아야 한다. 이름은 login 문구 파일에 있다 */
export const DEMO_ACCOUNTS = [
  { loginId: 'manager01', label: 'demoManager' },
  { loginId: 'staff01', label: 'demoStaff' },
  { loginId: 'admin01', label: 'demoAdmin' },
] as const
