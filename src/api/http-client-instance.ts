import { createHttpClient } from './http-client'

/** 앱의 API 요청에 쓰는 클라이언트. 기본 주소는 .env의 VITE_API_BASE_URL이다 */
export const httpClient = createHttpClient({
  baseUrl: import.meta.env['VITE_API_BASE_URL'] ?? '/api',
})
