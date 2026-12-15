/** 목 서버가 저장하는 조직, 직원 데이터의 모양. 서버가 실제로 가진다고 가정하는 값이다 */

export const HR_STATE_VERSION = 2

export const POSITION_KINDS = ['rank', 'duty'] as const
export type PositionKind = (typeof POSITION_KINDS)[number]

export interface HrDepartment {
  id: string
  parentId: string | null
  name: string
  active: boolean
}

export interface HrPosition {
  id: string
  kind: PositionKind
  name: string
  active: boolean
}

export interface HrEmployee {
  id: string
  employeeNo: string
  status: 'active' | 'left'
  name: string
  departmentId: string
  /** 직급 이름. 화면의 직급 항목이 직접 입력이면 입력한 글이 그대로 들어간다 */
  position: string
  /** 직급 목록에서 고른 경우의 직급 id. 직접 입력이면 빈 글자다 */
  positionId: string
  joinedAt: string
  email: string
  phone: string
  leftAt: string | null
  leaveReason: string | null
  /** 증명사진 주소. 없으면 null. 목 서버는 작은 사진을 데이터 주소로 저장한다 */
  photoUrl: string | null
}

export interface HrHistoryEvent {
  id: string
  employeeId: string
  type: 'join' | 'leave' | 'rejoin'
  date: string
  reason: string | null
}

export const CARD_AREA_IDS = ['education', 'career', 'license', 'family'] as const
export type CardAreaId = (typeof CARD_AREA_IDS)[number]

/** 인사 카드의 한 행. 항목 값은 영역 정의의 `key`마다 글자 하나다 */
export interface HrCardRow {
  id: string
  employeeId: string
  area: CardAreaId
  values: Record<string, string>
}

/** 목 저장소의 전체 상태. `departments`와 `positions`의 배열 순서가 화면의 순서다 */
export interface HrState {
  version: typeof HR_STATE_VERSION
  nextDepartment: number
  nextPosition: number
  nextEmployee: number
  nextHistory: number
  nextCard: number
  departments: HrDepartment[]
  positions: HrPosition[]
  employees: HrEmployee[]
  history: HrHistoryEvent[]
  cards: HrCardRow[]
}

/** 요청을 처리한 결과. 실패하면 서버가 돌려줄 상태 코드와 문구를 담는다 */
export type HrFailure = {
  ok: false
  status: 400 | 404 | 409 | 413
  message: string
  fieldErrors?: Record<string, string>
}
export type HrResult<T> = { ok: true; state: HrState; value: T } | HrFailure

export const fail = (status: HrFailure['status'], message: string, fieldErrors?: Record<string, string>): HrFailure =>
  fieldErrors === undefined ? { ok: false, status, message } : { ok: false, status, message, fieldErrors }
