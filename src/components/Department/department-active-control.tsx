import type { Department } from '../../types/department-types'

interface DepartmentActiveControlProps {
  department: Department
  canEdit: boolean
  onFailed: () => void
}

/** 부서 폐지를 고르지 않은 경우: 폐지 버튼 없이 비어 있다 */
export const DepartmentActiveControl: (props: DepartmentActiveControlProps) => null = () => null
