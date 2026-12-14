/** 실제 서버(server/)가 구현한 API. 함께 쓰기를 켜면 이 목 핸들러를 빼고 요청을 서버로 보낸다 */
export const SERVER_ROUTES: readonly string[] = [
  // 인증
  'POST /auth/login',
  'POST /auth/refresh',
  'GET /auth/me',
  'POST /auth/logout',
  // 부서, 직원, 직급
  'GET /departments',
  'POST /departments',
  'PUT /departments/:id',
  'GET /employees',
  'GET /employees/:id',
  'POST /employees',
  'PUT /employees/:id',
  'GET /positions',
]
