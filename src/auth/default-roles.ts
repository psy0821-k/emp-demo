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
  },
  {
    "id": "MANAGER",
    "name": "팀장",
    "permissions": {
      "departments": {
        "create": 0,
        "read": 1,
        "update": 0,
        "delete": 0
      },
      "employees": {
        "create": 0,
        "read": 1,
        "update": 0,
        "delete": 0
      },
      "appointments": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "certificates": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "approvals": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 0
      },
      "attendance": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 0
      },
      "attendance-schedule": {
        "create": 0,
        "read": 1,
        "update": 1,
        "delete": 0
      },
      "attendance-team": {
        "create": 0,
        "read": 1,
        "update": 1,
        "delete": 0
      },
      "attendance-settings": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "payroll": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "payroll-settings": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "payroll-payslips": {
        "create": 0,
        "read": 1,
        "update": 0,
        "delete": 0
      },
      "payroll-voucher": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "expenses": {
        "create": 0,
        "read": 1,
        "update": 0,
        "delete": 0
      },
      "expenses-payments": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "expenses-budgets": {
        "create": 0,
        "read": 1,
        "update": 0,
        "delete": 0
      },
      "partners": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "items": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "item-categories": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "units": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "inventory-warehouses": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "inventory-receive": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "inventory-stocks": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "inventory-movements": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "inventory-orders": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "inventory-release": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "inventory-transfer": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "inventory-count": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "inventory-safety": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "inventory-reorder": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "supplies": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 0
      },
      "assets": {
        "create": 0,
        "read": 1,
        "update": 0,
        "delete": 0
      },
      "asset-audits": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "maintenance": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 0
      },
      "maintenance-checks": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "documents": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 0
      },
      "admin-accounts": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "audit-logs": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "trainings": {
        "create": 0,
        "read": 1,
        "update": 0,
        "delete": 0
      },
      "training-status": {
        "create": 0,
        "read": 1,
        "update": 0,
        "delete": 0
      },
      "contracts": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "board": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 1
      }
    }
  },
  {
    "id": "STAFF",
    "name": "직원",
    "permissions": {
      "departments": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "employees": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "appointments": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "certificates": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "approvals": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 0
      },
      "attendance": {
        "create": 1,
        "read": 1,
        "update": 1,
        "delete": 0
      },
      "attendance-schedule": {
        "create": 0,
        "read": 1,
        "update": 0,
        "delete": 0
      },
      "attendance-team": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "attendance-settings": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "payroll": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "payroll-settings": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "payroll-payslips": {
        "create": 0,
        "read": 1,
        "update": 0,
        "delete": 0
      },
      "payroll-voucher": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "expenses": {
        "create": 0,
        "read": 1,
        "update": 0,
        "delete": 0
      },
      "expenses-payments": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "expenses-budgets": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "partners": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "items": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "item-categories": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "units": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "inventory-warehouses": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "inventory-receive": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "inventory-stocks": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "inventory-movements": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "inventory-orders": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "inventory-release": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "inventory-transfer": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "inventory-count": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "inventory-safety": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "inventory-reorder": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "supplies": {
        "create": 1,
        "read": 1,
        "update": 0,
        "delete": 0
      },
      "assets": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "asset-audits": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "maintenance": {
        "create": 1,
        "read": 1,
        "update": 0,
        "delete": 0
      },
      "maintenance-checks": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "documents": {
        "create": 0,
        "read": 1,
        "update": 0,
        "delete": 0
      },
      "admin-accounts": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "audit-logs": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "trainings": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "training-status": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
      },
      "contracts": {
        "create": 0,
        "read": 0,
        "update": 0,
        "delete": 0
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
