import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import { DEFAULT_POSITIONS_PATH } from '../configs/employee-config'
import { useEmployeeConnection } from '../contexts/EmployeeContext'
import type { EmployeeField, EmployeeFieldOption } from '../types/employee-field-types'
import { useDepartmentList } from './useDepartmentList'
import type { DepartmentSummary } from './useDepartmentList'
import { EMPLOYEES_KEY } from '../configs/query-keys'

const positionListSchema = z.array(z.object({ id: z.string(), kind: z.string(), name: z.string(), active: z.boolean() }))

type PositionSummary = z.infer<typeof positionListSchema>[number]

/** 사용 중인 부서만 고를 수 있다 */
export function toDepartmentOptions(departments: readonly DepartmentSummary[] | undefined): EmployeeFieldOption[] {
  return (departments ?? [])
    .filter((department) => department.active)
    .map((department) => ({ value: department.id, label: department.name }))
}

/** 사용 중인 직급만 고를 수 있다. 값은 id, 보이는 글은 이름이다 */
export function toPositionOptions(positions: readonly PositionSummary[] | undefined): EmployeeFieldOption[] {
  return (positions ?? []).filter((position) => position.active).map((position) => ({ value: position.id, label: position.name }))
}

/**
 * 서버에서 받는 선택지(부서, 직급). 항목 정의에서 쓰는 것만 요청한다.
 * `optionsOf`는 항목의 고정 선택지를 우선하고, 없으면 서버의 선택지를 돌려준다.
 */
export function useFieldOptions(fields: readonly EmployeeField[]) {
  const { client, positionsPath = DEFAULT_POSITIONS_PATH } = useEmployeeConnection()
  const departments = useDepartmentList(fields.some((field) => field.source === 'departments'))
  const positions = useQuery({
    queryKey: [...EMPLOYEES_KEY, 'positions'],
    enabled: fields.some((field) => field.source === 'positions'),
    staleTime: 0,
    queryFn: async ({ signal }) => positionListSchema.parse(await client.get(positionsPath, { query: { kind: 'rank' }, signal })),
  })

  const optionsOf = (field: EmployeeField): EmployeeFieldOption[] => {
    if (field.options !== undefined) return [...field.options]
    if (field.source === 'departments') return toDepartmentOptions(departments.data)
    if (field.source === 'positions') return toPositionOptions(positions.data)
    return []
  }
  return { optionsOf, hasError: departments.isError || positions.isError }
}
