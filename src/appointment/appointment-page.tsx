import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { AppointmentForm } from './appointment-form'
import { useAppointmentText } from './appointment-text'
import { APPOINTMENT_KEY, useAppointmentAction, useAppointmentApi } from './use-appointment'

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
      <h2 id="appointment-title">{text('pageTitle')}</h2>
      <p>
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
      </p>
      <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
      {list.isPending && <p role="status">{text('loading')}</p>}
      {(list.isError || options.isError) && <p role="alert">{text('loadFailed')}</p>}
      {list.data?.items.length === 0 && <p>{text('empty')}</p>}
      {list.data !== undefined && list.data.items.length > 0 && (
        <table>
          <thead>
            <tr>
              {COLUMNS.map((key) => (
                <th key={key} scope="col">
                  {text(key)}
                </th>
              ))}
            </tr>
          </thead>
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
                  {text(item.status)}
                  {canEdit && item.status === 'scheduled' && (
                    <>
                      {' '}
                      <button type="button" disabled={action.isPending} onClick={() => action.run(() => api.cancel(item.id))}>
                        {text('cancel')}
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {canEdit && options.data !== undefined && (
        <AppointmentForm options={options.data} disabled={action.isPending} onSubmit={(values, reset) => action.run(() => api.create(values), reset)} />
      )}
    </section>
  )
}
