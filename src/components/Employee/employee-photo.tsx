import type { Employee } from '../../types/employee-types'

interface EmployeePhotoProps {
  employee: Employee
  canEdit: boolean
}

/** 증명사진을 고르지 않은 경우: 상세에 사진이 없다 */
export const EmployeePhoto: (props: EmployeePhotoProps) => null = () => null
