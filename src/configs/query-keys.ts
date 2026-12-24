export const ACCOUNTS_KEY = ['admin-accounts', 'list'] as const

export const ROLES_KEY = ['admin-accounts', 'roles'] as const

export const APPOINTMENT_KEY = ['appointments'] as const

export const APPROVAL_KEY = ['approval'] as const

export const ASSET_KEY = ['assets'] as const

export const ATTENDANCE_KEY = ['attendance'] as const

export const BOARD_KEY = ['board'] as const

export const CONTRACT_KEY = ['contract'] as const

export const DEPARTMENTS_KEY = ['departments'] as const

export const EMPLOYEES_KEY = ['employees'] as const

export const DEPARTMENT_LIST_KEY = [...EMPLOYEES_KEY, 'departments'] as const

export const EXPENSE_KEY = ['expense'] as const

export const HR_DASHBOARD_KEY = ['hr-dashboard'] as const

export const INVENTORY_KEY = ['inventory'] as const

export const ITEMS_KEY = ['items'] as const

/** 분류 관리 화면의 목록 키. 품목 키 아래라 `ITEMS_KEY`를 무효화하면 함께 다시 받는다(선택 상자의 분류도 최신이 된다) */
export const CATEGORY_TREE_KEY = [...ITEMS_KEY, 'category-tree'] as const

export const MAINTENANCE_KEY = ['maintenance'] as const

export const PARTNERS_KEY = ['partners'] as const

export const PAYROLL_KEY = ['payroll'] as const

export const TRAINING_KEY = ['training'] as const

/** 회계 원장 */
export const ACCOUNTING_KEY = ['accounting'] as const
