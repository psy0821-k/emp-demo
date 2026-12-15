import type { Department } from '../../types/department-types'

interface DepartmentMembersProps {
  department: Department
}

/** 소속 직원 보기를 고르지 않은 경우: 비어 있다 */
export const DepartmentMembers: (props: DepartmentMembersProps) => null = () => null
