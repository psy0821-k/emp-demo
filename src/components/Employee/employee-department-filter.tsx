import { TreeView } from '../../tree/tree-view'
import { toFilterItems } from './department-filter-state'
import { useEmployeeText } from '../../locales/employee-text'
import { useDepartmentList } from '../../hooks/useDepartmentList'

interface DepartmentFilterPanelProps {
  departmentId: string | undefined
  onSelect: (departmentId: string | undefined) => void
}

/**
 * 부서 트리 필터(부서 모듈과 함께 쓰는 경우). 부서를 고르면 그 부서와 하위 부서의 직원이 보이고,
 * 선택은 주소에 담긴다. 부서 목록을 받지 못해도 직원 목록은 필터 없이 쓸 수 있다.
 */
export function DepartmentFilterPanel({ departmentId, onSelect }: DepartmentFilterPanelProps) {
  const text = useEmployeeText()
  const departments = useDepartmentList()
  const items = departments.isSuccess ? toFilterItems(departments.data) : []
  const selectedName = items.find((item) => item.id === departmentId)?.label

  return (
    <aside aria-label={text('departmentFilterTitle')} className="emp-split-side emp-panel">
      <h3>{text('departmentFilterTitle')}</h3>
      {departmentId !== undefined && (
        <p>
          {selectedName ?? text('selectedDepartment')}{' '}
          <button type="button" onClick={() => onSelect(undefined)}>
            {text('clearDepartment')}
          </button>
        </p>
      )}
      {departments.isPending && <p role="status">{text('loading')}</p>}
      {departments.isError && (
        <div>
          <p role="alert">{text('departmentsLoadFailed')}</p>
          <button type="button" onClick={() => void departments.refetch()}>
            {text('retry')}
          </button>
        </div>
      )}
      {departments.isSuccess && items.length === 0 && <p>{text('departmentsEmpty')}</p>}
      {items.length > 0 && (
        <TreeView
          items={items}
          label={text('departmentFilterLabel')}
          defaultExpanded="all"
          onActivate={(item) => onSelect(item.id)}
          rowProps={(item) => ({ 'aria-selected': item.id === departmentId, style: item.id === departmentId ? { fontWeight: 700 } : {} })}
        />
      )}
    </aside>
  )
}
