/** 개발 모드의 목 서버에 미리 들어 있는 시험 계정. 실제 서버에는 없다 */
export const MOCK_ADMIN = {
  loginId: 'admin',
  password: 'Admin1234!',
  name: '시험 관리자',
  role: { id: 'ADMIN', name: '관리자' },
} as const

/** 모든 시험 계정이 쓰는 비밀번호(개발 모드의 목 서버에서만 쓴다) */
export const MOCK_PASSWORD: string = MOCK_ADMIN.password
