import type { Employee } from '../../types/employee-types'

interface LeaveActionProps {
  employee: Employee
  onDone: (message: string) => void
}

/** 퇴사 처리를 고르지 않은 경우: 퇴사 처리 버튼 없이 비어 있다 */
export const LeaveAction: (props: LeaveActionProps) => null = () => null
