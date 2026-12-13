export const CRUD_ACTIONS = ['create', 'read', 'update', 'delete'] as const

export type CrudAction = (typeof CRUD_ACTIONS)[number]

/** 페이지 하나에 대한 CRUD 권한 */
export type CrudPermission = Record<CrudAction, boolean>

/** 페이지 id별 권한 */
export type PagePermissions = Record<string, CrudPermission>

export interface PermissionSubject {
  permissions: PagePermissions
}

export interface PermissionPage {
  /** 권한 데이터의 키 */
  id: string
  title: string
  route: string
}

/** 목 API 응답으로 쓰는 예시 역할. 권한 값은 서버 응답 형태(1, 0)다 */
export interface ExampleRole {
  id: string
  name: string
  permissions: Record<string, Record<CrudAction, 0 | 1>>
}
