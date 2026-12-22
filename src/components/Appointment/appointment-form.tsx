import { translateLabel } from '../../i18n/translate-label'
import { useState } from 'react'
import type { AppointmentOptions, AppointmentValues } from '../../services/appointment-api'
import { useAppointmentText } from '../../locales/appointment-text'

const EMPTY: AppointmentValues = { employeeIds: [], date: '', departmentId: '', positionId: '', reason: '' }

interface AppointmentFormProps {
  options: AppointmentOptions
  disabled: boolean
  /** 저장이 끝나면 `reset`을 불러 입력을 비운다 */
  onSubmit: (values: AppointmentValues, reset: () => void) => void
}

/** 발령 등록. 직원을 여러 명 고르면 같은 내용으로 한 번에 발령한다 */
export function AppointmentForm({ options, disabled, onSubmit }: AppointmentFormProps) {
  const text = useAppointmentText()
  const [values, setValues] = useState(EMPTY)
  const [error, setError] = useState('')
  const change = (next: Partial<AppointmentValues>) => setValues((current) => ({ ...current, ...next }))
  const toggle = (id: string, checked: boolean) =>
    change({ employeeIds: checked ? [...values.employeeIds, id] : values.employeeIds.filter((chosen) => chosen !== id) })

  return (
    <form
      className="emp-panel"
      noValidate
      aria-labelledby="appointment-form-title"
      onSubmit={(event) => {
        event.preventDefault()
        const isComplete = values.employeeIds.length > 0 && values.date !== '' && (values.departmentId !== '' || values.positionId !== '')
        setError(isComplete ? '' : text('errRequired'))
        if (isComplete) onSubmit(values, () => setValues(EMPTY))
      }}
    >
      <h3 id="appointment-form-title">{text('formTitle')}</h3>
      <fieldset className="emp-check-list">
        <legend>{text('employees')}</legend>
        {options.employees.map((employee) => (
          <label key={employee.id}>
            <input
              type="checkbox"
              checked={values.employeeIds.includes(employee.id)}
              onChange={(event) => toggle(employee.id, event.target.checked)}
            />{' '}
            {employee.name} ({translateLabel(employee.departmentName)} {translateLabel(employee.position)})
          </label>
        ))}
      </fieldset>
      <div className="emp-field-row">
        <label>
          {text('date')} <input type="date" value={values.date} onChange={(event) => change({ date: event.target.value })} />
        </label>
        <label>
          {text('newDepartment')}{' '}
          <select value={values.departmentId} onChange={(event) => change({ departmentId: event.target.value })}>
            <option value="">{text('noChange')}</option>
            {options.departments.map((department) => (
              <option key={department.id} value={department.id}>
                {translateLabel(department.name)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {text('newPosition')}{' '}
          <select value={values.positionId} onChange={(event) => change({ positionId: event.target.value })}>
            <option value="">{text('noChange')}</option>
            {options.positions.map((position) => (
              <option key={position.id} value={position.id}>
                {translateLabel(position.name)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {text('reason')} <input maxLength={200} value={values.reason} onChange={(event) => change({ reason: event.target.value })} />
        </label>
      </div>
      <p role="alert">{error}</p>
      <button type="submit" disabled={disabled}>
        {text('register')}
      </button>
    </form>
  )
}
