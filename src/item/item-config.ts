import type { HttpClient } from '../api/types'

/** 서버 경로의 기본 앞부분. 서버가 다르면 `basePath`로 한 곳에서 바꾼다 */
export const DEFAULT_BASE_PATH = '/items'

/** 분류 선택 상자가 쓰는 분류 목록 경로의 기본값 */
export const DEFAULT_CATEGORIES_PATH = '/item-categories'

/** 단위 선택 상자가 쓰는 단위 목록 경로의 기본값 */
export const DEFAULT_UNITS_PATH = '/units'

export interface ItemApiOptions {
  basePath?: string | undefined
}

/** 품목 화면이 쓰는 서버 연결 */
export interface ItemConnection extends ItemApiOptions {
  client: HttpClient
  /** 분류 선택이 쓰는 서버 경로. 서버가 다르면 한 곳에서 바꾼다 */
  categoriesPath?: string | undefined
  /** 단위 선택이 쓰는 서버 경로 */
  unitsPath?: string | undefined
}

/** 라우터에 등록할 화면 주소. 앱의 주소 체계에 맞게 한 곳에서 바꾼다 */
export const ITEM_ROUTE_PATTERNS = {
  list: '/items',
  create: '/items/new',
  detail: '/items/:itemId',
  edit: '/items/:itemId/edit',
} as const

/** 화면 주소의 품목 id 자리 이름 */
export const ITEM_ID_PARAM = 'itemId'

/** 서버가 정하는 id의 허용 형식. 경로에 넣기 전에 확인한다 */
const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/

/** 경로나 요청에 넣어도 되는 id 형식인지 확인한다. 주소에서 읽은 값은 이 확인을 거친 뒤에 쓴다 */
export function isSafeId(id: string): boolean {
  return ID_PATTERN.test(id)
}

/** 앞부분과 뒷부분 사이에 `/`가 하나만 오게 잇는다. id가 허용 형식이 아니면 요청을 만들지 않고 오류를 던진다 */
export function itemPath(basePath: string | undefined, id?: string, tail?: string): string {
  const root = (basePath ?? DEFAULT_BASE_PATH).replace(/\/+$/, '')
  if (id === undefined) return root
  if (!ID_PATTERN.test(id)) throw new Error('품목 id 형식이 올바르지 않습니다.')
  return [root, encodeURIComponent(id), tail].filter((part) => part !== undefined).join('/')
}

/** 품목 화면 주소. id는 형식을 확인해 인코딩한다 */
export function itemRoute(kind: 'list' | 'create'): string
export function itemRoute(kind: 'detail' | 'edit', id: string): string
export function itemRoute(kind: keyof typeof ITEM_ROUTE_PATTERNS, id?: string): string {
  const pattern = ITEM_ROUTE_PATTERNS[kind]
  if (id === undefined) return pattern
  if (!ID_PATTERN.test(id)) throw new Error('품목 id 형식이 올바르지 않습니다.')
  return pattern.replace(`:${ITEM_ID_PARAM}`, encodeURIComponent(id))
}
