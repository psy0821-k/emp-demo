/** 서버 경로의 기본값. 서버가 다르면 한 곳에서 바꾼다 */
export const TRANSLATION_PATH = '/translations'

/** 라우터에 등록할 화면 주소 */
export const TRANSLATION_ROUTE = '/translations'

/** 번역할 수 있는 등록 데이터의 종류. 화면 문구가 아니라 서버에 등록하는 이름이다 */
export const TRANSLATION_KINDS = ['department', 'position', 'itemCategory', 'unit', 'warehouse', 'role', 'other'] as const
export type TranslationKind = (typeof TRANSLATION_KINDS)[number]

export const TRANSLATION_PAGE_SIZE = 20
export const TRANSLATION_TEXT_MAX = 100
