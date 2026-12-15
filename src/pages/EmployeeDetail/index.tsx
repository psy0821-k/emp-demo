import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../page-layout/status-badge'
import { EMPLOYEE_ID_PARAM, employeeRoute } from '../../employee/employee-config'
import { EmployeeCard } from '../../employee/employee-card'
import { EmployeePhoto } from '../../employee/employee-photo'
import { EmployeeChangeHistory } from '../../employee/employee-change-history'
import { EmployeeHistory } from '../../employee/employee-history'
import { EMPLOYEE_FIELDS } from '../../employee/employee-fields'
import { statusTextKey } from '../../employee/employee-status'
import { useEmployeeText } from '../../employee/employee-text'
import { displayText } from '../../employee/employee-types'
import { LeaveAction } from '../../employee/leave-action'
import { RehireAction } from '../../employee/rehire-action'
import { useEmployee } from '../../employee/use-employees'

interface EmployeeDetailPageProps {
  /** 수정, 퇴사 처리, 재입사 처리 버튼을 보일지. 화면 편의일 뿐이며 서버가 쓰기 권한을 최종으로 검증한다. 기본은 보기만 */
  canEdit?: boolean | undefined
}

/**
 * 직원 상세. 퇴사한 직원은 수정과 퇴사 처리 버튼 없이 퇴사일과 사유가 보인다.
 * 불러오지 못하면 오류와 다시 시도만 보인다.
 */
export function EmployeeDetailPage({ canEdit = false }: EmployeeDetailPageProps) {
  const text = useEmployeeText()
  const { [EMPLOYEE_ID_PARAM]: employeeId = '' } = useParams()
  const employee = useEmployee(employeeId)
  const [notice, setNotice] = useState('')

  return (
    <section aria-labelledby="employee-detail-title">
      <PageHeader titleId="employee-detail-title" title={text('detailTitle')}>
        <Link to={employeeRoute('list')} className="emp-button">
          {text('backToList')}
        </Link>
        {canEdit && employee.isSuccess && employee.data.status === 'active' && (
          <Link to={employeeRoute('edit', employee.data.id)} className="emp-button emp-button--primary">
            {text('edit')}
          </Link>
        )}
      </PageHeader>
      {employee.isPending && <p role="status">{text('loading')}</p>}
      {employee.isError && (
        <div>
          <p role="alert">{text('loadFailed')}</p>
          <button type="button" onClick={() => void employee.refetch()}>
            {text('retry')}
          </button>
        </div>
      )}
      {employee.isSuccess && (
        <>
          <div className="emp-panel">
            <EmployeePhoto employee={employee.data} canEdit={canEdit} />
            <dl>
              <dt>{text('employeeNo')}</dt>
              <dd>{employee.data.employeeNo}</dd>
              {EMPLOYEE_FIELDS.map((field) => (
                <div key={field.key}>
                  <dt>{field.label}</dt>
                  <dd>{displayText(employee.data, field)}</dd>
                </div>
              ))}
              <dt>{text('status')}</dt>
              <dd>
                <StatusBadge tone={employee.data.status === 'active' ? 'ok' : 'neutral'}>
                  {text(statusTextKey(employee.data.status))}
                </StatusBadge>
              </dd>
              {employee.data.status === 'left' && (
                <>
                  <dt>{text('leftAt')}</dt>
                  <dd>{employee.data.leftAt}</dd>
                  <dt>{text('leaveReason')}</dt>
                  <dd>{employee.data.leaveReason}</dd>
                </>
              )}
            </dl>
          </div>
          {canEdit && employee.data.status === 'active' && (
            <div className="emp-actions">
              <LeaveAction employee={employee.data} onDone={setNotice} />
            </div>
          )}
          {canEdit && employee.data.status === 'left' && (
            <p>
              <RehireAction employee={employee.data} onDone={setNotice} />
            </p>
          )}
          <p role="status">{notice}</p>
          <EmployeeCard employeeId={employee.data.id} isLocked={employee.data.status === 'left'} canEdit={canEdit} />
          <EmployeeHistory employeeId={employee.data.id} />
          <EmployeeChangeHistory employeeId={employee.data.id} />
        </>
      )}
    </section>
  )
}
