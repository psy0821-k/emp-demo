export type EmployeeFieldKind = 'text' | 'select' | 'date' | 'email'

export interface EmployeeFieldOption {
  value: string
  label: string
}

export interface EmployeeField {
  /** 서버 요청과 응답에서 쓰는 이름 */
  key: string
  label: string
  kind: EmployeeFieldKind
  required: boolean
  /** 목록 표에 열로 보일지. 목록의 첫 열은 상세로 가는 링크가 된다 */
  inList: boolean
  /** 글자 수 한계(text, email). 없으면 100자 */
  maxLength?: number | undefined
  /** select의 고정 선택지. 정하지 않고 `source`를 쓰면 서버에서 불러온다 */
  options?: readonly EmployeeFieldOption[] | undefined
  /**
   * select의 선택지를 서버에서 가져온다. 'departments'는 부서 목록(`GET /departments`),
   * 'positions'는 직급 목록(`GET /positions?kind=rank`)이며 값은 id, 보이는 글은 이름이다
   */
  source?: 'departments' | 'positions' | undefined
  /** 표와 상세에 보일 값이 `key`와 다른 응답 항목일 때(예: 부서 id 대신 이름) */
  displayKey?: string | undefined
}

/**
 * 직원 항목 정의. 폼, 표 열, 검증은 이 목록에서 만든다. 항목을 더하려면 한 줄을 추가한다.
 * 사번(`employeeNo`)과 재직 상태(`status`)는 서버가 정하므로 여기에 두지 않는다.
 * 서버는 여기의 `key`를 요청으로 받고 응답으로 돌려주어야 한다.
 */
export const EMPLOYEE_FIELDS: readonly EmployeeField[] = [
  { key: 'name', label: '이름', kind: 'text', required: true, inList: true, maxLength: 30 },
  {
    key: 'departmentId',
    label: '소속 부서',
    kind: 'select',
    required: true,
    inList: true,
    source: 'departments',
    displayKey: 'departmentName',
  },
  { key: 'position', label: '직급', kind: 'text', required: false, inList: true, maxLength: 30 },
  { key: 'joinedAt', label: '입사일', kind: 'date', required: true, inList: true },
  { key: 'email', label: '이메일', kind: 'email', required: false, inList: false, maxLength: 100 },
  { key: 'phone', label: '전화번호', kind: 'text', required: false, inList: false, maxLength: 20 },
]
