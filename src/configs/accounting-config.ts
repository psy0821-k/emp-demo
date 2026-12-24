/** 서버 경로의 기본값. 서버가 다르면 한 곳에서 바꾼다 */
export const ACCOUNTING_PATH = '/accounting'

/** 라우터에 등록할 화면 주소 */
export const ACCOUNTING_ROUTES = { ledger: '/accounting' } as const

/** 전표 한 장에 넣을 수 있는 줄 수 */
export const JOURNAL_LINE_LIMITS = { min: 2, max: 20 } as const
