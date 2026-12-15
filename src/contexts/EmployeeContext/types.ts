import type { HttpClient } from '../../types/api-types'
import type { EmployeeApiOptions } from '../../configs/employee-config'

/** 직원 화면이 쓰는 서버 연결 */
export interface EmployeeConnection extends EmployeeApiOptions {
  client: HttpClient
  /** 소속 부서 선택과 부서 필터가 쓰는 서버 경로. 서버가 다르면 한 곳에서 바꾼다 */
  departmentsPath?: string | undefined
  /** 직급을 목록에서 고를 때 쓰는 서버 경로 */
  positionsPath?: string | undefined
}
