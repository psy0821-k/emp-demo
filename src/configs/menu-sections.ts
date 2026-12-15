/** 업무 영역. 순서가 메뉴 순서이며, id는 영역 색(--emp-section-*)의 이름이다 */
export const SECTIONS = [
  {
    id: 'people',
    label: '인사',
    prefixes: ['/employees', '/departments', '/positions', '/appointments', '/certificates', '/trainings', '/training-status'],
  },
  { id: 'work', label: '근태·급여', prefixes: ['/attendance', '/payroll'] },
  { id: 'supply', label: '물품·거래', prefixes: ['/inventory', '/items', '/item-categories', '/units', '/partners', '/supplies'] },
  { id: 'facility', label: '장비·계약', prefixes: ['/assets', '/asset-audits', '/maintenance', '/maintenance-checks', '/contracts'] },
  { id: 'office', label: '결재·소통', prefixes: ['/approvals', '/expenses', '/documents', '/board'] },
] as const

/** 어느 영역에도 속하지 않는 경로가 모이는 영역 */
export const ADMIN_SECTION = { id: 'admin', label: '관리' } as const
