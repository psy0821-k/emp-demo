import type { Department } from './department-types'

interface DepartmentOrgChartProps {
  departments: readonly Department[]
}

/** 조직도를 고르지 않은 경우: 비어 있다 */
export const DepartmentOrgChart: (props: DepartmentOrgChartProps) => null = () => null
