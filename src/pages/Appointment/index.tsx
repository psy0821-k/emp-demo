import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../page-layout/status-badge'
import { AppointmentForm } from '../../appointment/appointment-form'
import { useAppointmentText } from '../../appointment/appointment-text'
import { useAppointmentAction, useAppointmentApi } from '../../hooks/useAppointment'
import { TableHead } from '../../page-layout/table-head'
import { APPOINTMENT_KEY } from '../../configs/query-keys'

const COLUMNS = ['date', 'employee', 'before', 'after', 'reason', 'status'] as const

/** 인사 발령: 목록과 직원별 이력, 등록, 예정 발령 취소. canEdit는 표시용이며 서버가 권한을 검증한다 */
export function AppointmentPage({ canEdit }: { canEdit: boolean }) {
  const text = useAppointmentText()
  const api = useAppointmentApi()
  const [employeeId, setEmployeeId] = useState('')
  const options = useQuery({ queryKey: [...APPOINTMENT_KEY, 'options'], queryFn: ({ signal }) => api.options(signal) })
  const list = useQuery({ queryKey: [...APPOINTMENT_KEY, 'list', employeeId], queryFn: ({ signal }) => api.list(employeeId, signal) })
  const action = useAppointmentAction()

  return (
    <section aria-labelledby="appointment-title">
      <PageHeader titleId="appointment-title" title={text('pageTitle')} />
      <div className="emp-toolbar">
        <label>
          {text('employee')}{' '}
          <select value={employeeId} onChange={(event) => setEmployeeId(event.target.value)}>
            <option value="">{text('allEmployees')}</option>
            {(options.data?.employees ?? []).map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
      {list.isPending && <p role="status">{text('loading')}</p>}
      {(list.isError || options.isError) && <p role="alert">{text('loadFailed')}</p>}
      {list.data?.items.length === 0 && <p className="emp-empty">{text('empty')}</p>}
      {list.data !== undefined && list.data.items.length > 0 && (
        <div className="emp-table-wrap">
          <table>
            <TableHead columns={COLUMNS} text={text} />
            <tbody>
              {list.data.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.date}</td>
                  <td>{item.employeeName}</td>
                  <td>
                    {item.before.departmentName} {item.before.position}
                  </td>
                  <td>
                    {item.after.departmentName} {item.after.position}
                  </td>
                  <td>{item.reason}</td>
                  <td>
                    <StatusBadge tone={item.status === 'scheduled' ? 'info' : 'ok'}>{text(item.status)}</StatusBadge>
                    {canEdit && item.status === 'scheduled' && (
                      <span className="emp-row-actions">
                        <button
                          type="button"
                          className="emp-button--danger"
                          disabled={action.isPending}
                          onClick={() => action.run(() => api.cancel(item.id))}
                        >
                          {text('cancel')}
                        </button>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {canEdit && options.data !== undefined && (
        <AppointmentForm
          options={options.data}
          disabled={action.isPending}
          onSubmit={(values, reset) => action.run(() => api.create(values), reset)}
        />
      )}
    </section>
  )
}
