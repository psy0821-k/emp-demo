import { useState } from 'react'
import { usePayrollText } from '../../locales/payroll-text'
import { DEDUCTION_KEYS } from '../../types/payroll-types'
import type { PayEdit, PayLine } from '../../types/payroll-types'

interface LineEditFormProps {
  line: PayLine
  disabled: boolean
  onSave: (edit: PayEdit) => void
  onCancel: () => void
}

const toText = (value: number | null | undefined) => (value === null || value === undefined ? '' : String(value))

/** 직원 한 명의 초과 시간과 공제 금액 수정. 비워 둔 칸은 자동으로 계산한다 */
export function LineEditForm({ line, disabled, onSave, onCancel }: LineEditFormProps) {
  const text = usePayrollText()
  const [hours, setHours] = useState(toText(line.edit.overtimeHours))
  const [amounts, setAmounts] = useState(() => DEDUCTION_KEYS.map((key) => toText(line.edit.deductions[key])))
  const [error, setError] = useState('')

  const submit = () => {
    const isHoursValid = hours === '' || /^\d{1,3}(\.\d{1,2})?$/.test(hours)
    if (!isHoursValid || !amounts.every((value) => value === '' || /^\d{1,9}$/.test(value))) return setError(text('errNumber'))
    const deductions: PayEdit['deductions'] = {}
    DEDUCTION_KEYS.forEach((key, index) => {
      const value = amounts[index]
      if (value !== undefined && value !== '') deductions[key] = Number(value)
    })
    onSave({ overtimeHours: hours === '' ? null : Number(hours), deductions })
  }

  return (
    <form
      className="emp-panel"
      noValidate
      aria-label={`${line.name} ${text('edit')}`}
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <h3>{line.name}</h3>
      <p>{text('blankIsAuto')}</p>
      <div className="emp-grid-fields">
        <label>
          {text('overtimeHours')}{' '}
          <input
            inputMode="decimal"
            value={hours}
            placeholder={String(line.overtimeHours)}
            onChange={(event) => setHours(event.target.value)}
          />
        </label>
        {DEDUCTION_KEYS.map((key, index) => (
          <label key={key}>
            {text(key)}{' '}
            <input
              inputMode="numeric"
              value={amounts[index] ?? ''}
              placeholder={String(line.deductions[key])}
              onChange={(event) => setAmounts((current) => current.map((value, at) => (at === index ? event.target.value : value)))}
            />
          </label>
        ))}
      </div>
      <p role="alert">{error}</p>
      <div className="emp-actions">
        <button type="submit" disabled={disabled}>
          {text('save')}
        </button>
        <button type="button" onClick={onCancel}>
          {text('cancel')}
        </button>
      </div>
    </form>
  )
}
