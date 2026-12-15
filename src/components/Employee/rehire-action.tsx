import type { Employee } from '../../types/employee-types'

interface RehireActionProps {
  employee: Employee
  onDone: (message: string) => void
}

/** 재입사 처리를 고르지 않은 경우: 재입사 버튼 없이 비어 있다 */
export const RehireAction: (props: RehireActionProps) => null = () => null
