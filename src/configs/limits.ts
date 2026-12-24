/** 시간과 개수 한도. 서버와 맞춰야 하거나 화면 동작을 정하는 값을 한곳에서 바꾼다 */

/* ───────── 시간(밀리초) ───────── */

/** 서버 요청을 기다리는 기본 시간. 업로드는 제한하지 않는다 */
export const DEFAULT_TIMEOUT_MS = 30_000

/** 로그인과 로그인 상태 확인의 응답을 기다리는 시간. 쉬고 있던 무료 서버는 깨어나는 데 2분 안팎이 걸린다 */
export const LOGIN_TIMEOUT_MS = 180_000

/** 로그인이 이 시간을 넘기면 서버가 깨어나는 중일 수 있다고 안내한다 */
export const SLOW_LOGIN_NOTICE_MS = 5_000

/** 권한을 불러오기를 기다리는 기본 시간 */
export const DEFAULT_PERMISSION_TIMEOUT_MS = 10_000

/** 실시간 검색에서 입력이 멈춘 뒤 조회하기까지 기다리는 기본 시간 */
export const DEFAULT_DELAY_MS = 400

/** 알림이 화면에 머무는 기본 시간. 오류 알림은 직접 닫을 때까지 둔다 */
export const DEFAULT_TOAST_DURATION_MS = 4000

/* ───────── 화면 ───────── */

/** 동시에 보이는 토스트의 최대 개수. 넘치면 대기했다가 자리가 나면 올라온다 */
export const MAX_VISIBLE_TOASTS = 3

/** 오류 문구가 너무 많아 화면이 길어지지 않게 하는 한계 */
export const MAX_SHOWN_ERRORS = 50

/* ───────── 엑셀·CSV ───────── */

/** 한 번에 등록할 수 있는 최대 행 수와 파일 크기. 서버도 같은 한계로 막아야 한다 */
export const IMPORT_MAX_ROWS = 1000
export const IMPORT_MAX_BYTES = 2 * 1024 * 1024

/** 내려받을 때 한 번에 받는 쪽 크기와 전체 상한. 대량 데이터는 서버가 파일을 만들어 주는 방식으로 바꾼다 */
export const EXPORT_PAGE_SIZE = 500
export const EXPORT_MAX_ROWS = 5000
/** 직원 목록 서버의 쪽 크기 상한. 내려받기는 이 크기로 나눠 받는다 */
export const EMPLOYEE_EXPORT_PAGE_SIZE = 100

/** 알림 연결이 끊긴 뒤 다시 시도하는 간격(ms). 실패할 때마다 두 배로 늘린다 */
export const NOTIFICATION_RETRY_MS = 1000
export const NOTIFICATION_MAX_RETRY_MS = 30_000
