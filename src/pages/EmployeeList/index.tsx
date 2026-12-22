import { formatDay } from '../../utils/format-region'
import { translateLabel } from '../../i18n/translate-label'
import { Link } from 'react-router'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../components/Badge'
import { PageSizeSelect, Pagination, TotalCount } from '../../components/List'
import { usePagination } from '../../hooks/usePagination'
import {
  useEmployeeConditions,
  DepartmentFilterPanel,
  EmployeeExcel,
  EmployeeSearchForm,
  STATUS_FILTERS,
  statusQuery,
  statusTextKey,
} from '../../components/Employee'
import { EMPLOYEE_FIELDS } from '../../types/employee-field-types'
import type { StatusFilter } from '../../components/Employee'
import { employeeRoute } from '../../configs/employee-config'
import { useEmployeeText } from '../../locales/employee-text'
import type { EmployeeTextKey } from '../../locales/employee-text-keys'
import { displayText } from '../../types/employee-types'
import type { Employee } from '../../types/employee-types'
import { useDepartmentFilter } from '../../hooks/useDepartmentFilter'
import { useEmployeeApi } from '../../hooks/useEmployees'
import { EMPLOYEES_KEY } from '../../configs/query-keys'

const STATUS_TEXT: Record<StatusFilter, EmployeeTextKey> = { active: 'statusActive', left: 'statusLeft', all: 'statusAll' }

const LIST_FIELDS = EMPLOYEE_FIELDS.filter((field) => field.inList)

interface EmployeeListPageProps {
  /** 등록 버튼을 보일지. 화면 편의일 뿐이며 서버가 쓰기 권한을 최종으로 검증한다. 기본은 보기만 */
  canEdit?: boolean | undefined
}

/**
 * 직원 목록. 처음에는 재직자만 보이고 재직 상태를 바꿔 퇴사자도 볼 수 있다. 조건과 쪽은 주소에 담긴다.
 * 불러오지 못하거나 응답 모양이 다르면 표 없이 오류와 다시 시도만 보인다.
 */
export function EmployeeListPage({ canEdit = false }: EmployeeListPageProps) {
  const text = useEmployeeText()
  const api = useEmployeeApi()
  const { status, keyword, setStatus } = useEmployeeConditions()
  const departmentFilter = useDepartmentFilter()
  const query = { ...statusQuery(status), ...departmentFilter.query, ...(keyword === '' ? {} : { q: keyword }) }
  const employees = usePagination<Employee>({
    queryKey: EMPLOYEES_KEY,
    query,
    fetchPage: (query, signal) => api.list(query, signal),
  })

  return (
    <section aria-labelledby="employee-list-title">
      <PageHeader titleId="employee-list-title" title={text('listTitle')}>
        {canEdit && (
          <Link to={employeeRoute('create')} className="emp-button emp-button--primary">
            {text('add')}
          </Link>
        )}
      </PageHeader>
      <div className="emp-split">
        <DepartmentFilterPanel departmentId={departmentFilter.departmentId} onSelect={departmentFilter.select} />
        <div className="emp-split-body">
          <div className="emp-toolbar">
            <EmployeeSearchForm />
            <label>
              {text('statusLabel')}{' '}
              <select
                value={status}
                onChange={(event) => setStatus(STATUS_FILTERS.find((filter) => filter === event.target.value) ?? 'active')}
              >
                {STATUS_FILTERS.map((filter) => (
                  <option key={filter} value={filter}>
                    {text(STATUS_TEXT[filter])}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <EmployeeExcel query={query} canEdit={canEdit} />
          <TotalCount totalCount={employees.totalCount} />
          {employees.isPending && <p role="status">{text('loading')}</p>}
          {employees.isError && (
            <div>
              <p role="alert">{text('loadFailed')}</p>
              <button type="button" onClick={employees.retry}>
                {text('retry')}
              </button>
            </div>
          )}
          {!employees.isError && employees.totalCount === 0 && <p className="emp-empty">{text('empty')}</p>}
          {!employees.isError && employees.items.length > 0 && (
            <div className="emp-table-wrap">
              <table aria-busy={employees.isPrevious} style={{ opacity: employees.isPrevious ? 0.5 : 1 }}>
                <thead>
                  <tr>
                    <th scope="col">{text('employeeNo')}</th>
                    {LIST_FIELDS.map((field) => (
                      <th key={field.key} scope="col">
                        {translateLabel(field.label)}
                      </th>
                    ))}
                    <th scope="col">{text('status')}</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.items.map((employee) => (
                    <tr key={employee.id}>
                      <td>{employee.employeeNo}</td>
                      {LIST_FIELDS.map((field, index) => (
                        <td key={field.key}>
                          {index === 0 ? (
                            <Link to={employeeRoute('detail', employee.id)}>
                              {field.kind === 'date'
                                ? formatDay(displayText(employee, field))
                                : translateLabel(displayText(employee, field))}
                            </Link>
                          ) : field.kind === 'date' ? (
                            formatDay(displayText(employee, field))
                          ) : (
                            translateLabel(displayText(employee, field))
                          )}
                        </td>
                      ))}
                      <td>
                        <StatusBadge tone={employee.status === 'active' ? 'ok' : 'neutral'}>
                          {text(statusTextKey(employee.status))}
                        </StatusBadge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="emp-list-footer">
            <PageSizeSelect size={employees.size} options={employees.sizeOptions} onSizeChange={employees.setSize} />
            <Pagination page={employees.page} totalPages={employees.totalPages} onPageChange={employees.setPage} />
          </div>
        </div>
      </div>
    </section>
  )
}
