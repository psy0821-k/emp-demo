import type { ExampleRole } from './permission-types'

/** 목 API 응답용 예시 데이터. 실제 권한 판단의 기본값으로 쓰지 않는다 */
export const DEFAULT_ROLES: ExampleRole[] = [
  {
    "id": "ADMIN",
    "name": "관리자",
    "permissions": {
      "departments": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "employees": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "appointments": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "certificates": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "approvals": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "attendance": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "attendance-schedule": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "attendance-team": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "attendance-settings": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "payroll": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "payroll-settings": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "payroll-payslips": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "payroll-voucher": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "expenses": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "expenses-payments": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "expenses-budgets": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "partners": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "items": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "item-categories": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "units": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "inventory-warehouses": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "inventory-receive": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "inventory-stocks": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "inventory-movements": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "inventory-orders": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "inventory-release": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "inventory-transfer": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "inventory-count": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "inventory-safety": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "inventory-reorder": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "supplies": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "assets": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "asset-audits": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "maintenance": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "maintenance-checks": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "documents": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "admin-accounts": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "audit-logs": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "trainings": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "training-status": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "contracts": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      },
      "board": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      }
    }
  }
]

/** 신규 사용자에게 부여할 기본 역할. 부여는 백엔드가 처리하며 권한 판단의 대체값으로 쓰지 않는다 */
export const NEW_USER_ROLE_ID: string | undefined = undefined
