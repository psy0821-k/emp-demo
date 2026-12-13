interface EmployeeCardProps {
  employeeId: string
  isLocked: boolean
  canEdit: boolean
}

/** 인사 카드 영역을 고르지 않은 경우: 비어 있다 */
export const EmployeeCard: (props: EmployeeCardProps) => null = () => null
