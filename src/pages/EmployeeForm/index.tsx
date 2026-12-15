import { Link, useNavigate, useParams } from 'react-router'
import { EMPLOYEE_ID_PARAM, employeeRoute } from '../../employee/employee-config'
import { EmployeeForm } from '../../employee/employee-form'
import { PageHeader } from '../Header'
import { useEmployeeText } from '../../employee/employee-text'
import { useEmployee } from '../../employee/use-employees'

/** 직원 등록 화면. 저장하면 만든 직원의 상세로 간다 */
export function EmployeeCreatePage() {
  const text = useEmployeeText()
  const navigate = useNavigate()
  return (
    <section aria-labelledby="employee-form-title">
      <PageHeader titleId="employee-form-title" title={text('newTitle')} />
      <EmployeeForm
        employee={null}
        onSaved={(saved, { photoFailed }) => void navigate(employeeRoute('detail', saved.id), { state: { photoFailed } })}
        onCancel={() => void navigate(employeeRoute('list'))}
      />
    </section>
  )
}

/**
 * 직원 수정 화면. 퇴사한 직원은 폼을 열지 않고 안내만 보인다(서버도 수정을 거부해야 한다).
 * 불러오지 못하면 오류와 다시 시도만 보인다.
 */
export function EmployeeEditPage() {
  const text = useEmployeeText()
  const navigate = useNavigate()
  const { [EMPLOYEE_ID_PARAM]: employeeId = '' } = useParams()
  const employee = useEmployee(employeeId)

  return (
    <section aria-labelledby="employee-form-title">
      <PageHeader titleId="employee-form-title" title={text('editTitle')} />
      {employee.isPending && <p role="status">{text('loading')}</p>}
      {employee.isError && (
        <div>
          <p role="alert">{text('loadFailed')}</p>
          <button type="button" onClick={() => void employee.refetch()}>
            {text('retry')}
          </button>
        </div>
      )}
      {employee.isSuccess && employee.data.status === 'left' && (
        <p role="alert">
          {text('leftLocked')} <Link to={employeeRoute('detail', employee.data.id)}>{text('detailTitle')}</Link>
        </p>
      )}
      {employee.isSuccess && employee.data.status === 'active' && (
        <EmployeeForm
          key={employee.data.id}
          employee={employee.data}
          onSaved={(saved, { photoFailed }) => void navigate(employeeRoute('detail', saved.id), { state: { photoFailed } })}
          onCancel={() => void navigate(employeeRoute('detail', employee.data.id))}
        />
      )}
    </section>
  )
}
