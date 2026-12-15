/** API 기본 주소. .env의 VITE_API_BASE_URL과 같은 값을 쓴다 */
export const API_BASE_URL: string = import.meta.env['VITE_API_BASE_URL'] ?? '/api'

/** .env에 VITE_ENABLE_MOCK=false를 두면 개발 모드에서도 목 서버를 켜지 않고 실제 서버로 요청한다 */
export function isMockEnabled(): boolean {
  return import.meta.env['VITE_ENABLE_MOCK'] !== 'false'
}

/** .env.local에 VITE_ENABLE_SERVER=true를 두면 서버가 구현한 API는 실제 서버로, 나머지는 목으로 처리한다 */
export function isServerEnabled(): boolean {
  return import.meta.env['VITE_ENABLE_SERVER'] === 'true'
}
