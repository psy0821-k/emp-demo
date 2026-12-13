import type { PermissionPage } from './permission-types'

/** 권한을 적용하는 페이지 */
export const PERMISSION_PAGES = [
  {
    "id": "departments",
    "title": "부서",
    "route": "/departments"
  },
  {
    "id": "employees",
    "title": "직원",
    "route": "/employees"
  },
  {
    "id": "appointments",
    "title": "인사 발령",
    "route": "/appointments"
  },
  {
    "id": "certificates",
    "title": "증명서 발급",
    "route": "/certificates"
  },
  {
    "id": "approvals",
    "title": "결재함",
    "route": "/approvals"
  },
  {
    "id": "attendance",
    "title": "내 근태",
    "route": "/attendance"
  },
  {
    "id": "attendance-schedule",
    "title": "근무표",
    "route": "/attendance/schedule"
  },
  {
    "id": "attendance-team",
    "title": "근태 현황",
    "route": "/attendance/team"
  },
  {
    "id": "attendance-settings",
    "title": "근태 설정",
    "route": "/attendance/settings"
  },
  {
    "id": "payroll",
    "title": "급여 대장",
    "route": "/payroll"
  },
  {
    "id": "payroll-settings",
    "title": "급여 설정",
    "route": "/payroll/settings"
  },
  {
    "id": "payroll-payslips",
    "title": "내 명세서",
    "route": "/payroll/payslips"
  },
  {
    "id": "payroll-voucher",
    "title": "급여 전표",
    "route": "/payroll/voucher"
  },
  {
    "id": "expenses",
    "title": "내 경비",
    "route": "/expenses"
  },
  {
    "id": "expenses-payments",
    "title": "지급 처리",
    "route": "/expenses/payments"
  },
  {
    "id": "expenses-budgets",
    "title": "예산",
    "route": "/expenses/budgets"
  },
  {
    "id": "partners",
    "title": "거래처",
    "route": "/partners"
  },
  {
    "id": "items",
    "title": "품목",
    "route": "/items"
  },
  {
    "id": "item-categories",
    "title": "품목 분류",
    "route": "/item-categories"
  },
  {
    "id": "units",
    "title": "단위",
    "route": "/units"
  },
  {
    "id": "inventory-warehouses",
    "title": "창고",
    "route": "/inventory/warehouses"
  },
  {
    "id": "inventory-receive",
    "title": "입고 등록",
    "route": "/inventory/receive"
  },
  {
    "id": "inventory-stocks",
    "title": "현재고",
    "route": "/inventory/stocks"
  },
  {
    "id": "inventory-movements",
    "title": "입출고 이력",
    "route": "/inventory/movements"
  },
  {
    "id": "inventory-orders",
    "title": "발주",
    "route": "/inventory/orders"
  },
  {
    "id": "inventory-release",
    "title": "출고 등록",
    "route": "/inventory/release"
  },
  {
    "id": "inventory-transfer",
    "title": "재고 이동",
    "route": "/inventory/transfer"
  },
  {
    "id": "inventory-count",
    "title": "재고 실사",
    "route": "/inventory/count"
  },
  {
    "id": "inventory-safety",
    "title": "안전재고",
    "route": "/inventory/safety"
  },
  {
    "id": "inventory-reorder",
    "title": "발주 제안",
    "route": "/inventory/reorder"
  },
  {
    "id": "supplies",
    "title": "부서별 공급",
    "route": "/supplies"
  },
  {
    "id": "assets",
    "title": "장비·자산",
    "route": "/assets"
  },
  {
    "id": "asset-audits",
    "title": "자산 실사",
    "route": "/asset-audits"
  },
  {
    "id": "maintenance",
    "title": "고장 접수",
    "route": "/maintenance"
  },
  {
    "id": "maintenance-checks",
    "title": "정기 점검",
    "route": "/maintenance-checks"
  },
  {
    "id": "documents",
    "title": "문서함",
    "route": "/documents"
  },
  {
    "id": "admin-accounts",
    "title": "관리자 계정",
    "route": "/admin-accounts"
  },
  {
    "id": "audit-logs",
    "title": "감사 로그",
    "route": "/audit-logs"
  },
  {
    "id": "trainings",
    "title": "교육 과정",
    "route": "/trainings"
  },
  {
    "id": "training-status",
    "title": "교육 이수 현황",
    "route": "/training-status"
  },
  {
    "id": "contracts",
    "title": "계약 관리",
    "route": "/contracts"
  },
  {
    "id": "board",
    "title": "게시판",
    "route": "/board"
  }
] as const satisfies readonly PermissionPage[]

export type PageId = (typeof PERMISSION_PAGES)[number]['id']
