import type { HttpClient } from '../../types/api-types'
import type { DepartmentApiOptions } from '../../configs/department-config'

/** 부서 화면이 쓰는 서버 연결 */
export interface DepartmentConnection extends DepartmentApiOptions {
  client: HttpClient
  /** 소속 직원 보기와 직급·직책 관리가 쓰는 서버 경로. 서버가 다르면 한 곳에서 바꾼다 */
  employeesPath?: string | undefined
  positionsPath?: string | undefined
}
