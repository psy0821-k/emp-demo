import { useState } from 'react'
import { usePayrollText } from '../../locales/payroll-text'
import { WAGE_TYPES } from '../../types/payroll-types'
import type { Wage, WageType } from '../../types/payroll-types'

const WAGE_KEYS = { standard: 'wageStandard', inclusive: 'wageInclusive' } as const

interface WageFormProps {
  name: string
  initial: Wage | null
  canEdit: boolean
  disabled: boolean
  onSave: (wage: Wage) => void
}

/** 직원 한 명의 임금 방식과 금액. 포괄임금제는 월 총액과 포함된 초과 시간을 받는다 */
export function WageForm({ name, initial, canEdit, disabled, onSave }: WageFormProps) {
  const text = usePayrollText()
  const [type, setType] = useState<WageType>(initial?.type ?? 'standard')
  const [amount, setAmount] = useState(initial === null ? '' : String(initial.amount))
  const [hours, setHours] = useState(initial?.type === 'inclusive' ? String(initial.includedHours) : '')
  const [allowance, setAllowance] = useState(String(initial?.allowance ?? 0))
  const [error, setError] = useState('')
  const isInclusive = type === 'inclusive'

  const submit = () => {
    const isAmountValid = /^[1-9]\d{0,8}$/.test(amount) && /^\d{1,9}$/.test(allowance)
    const isHoursValid = !isInclusive || (/^\d{1,3}$/.test(hours) && Number(hours) > 0)
    if (!isAmountValid || !isHoursValid) return setError(text('errWage'))
    setError('')
    onSave({ type, amount: Number(amount), includedHours: isInclusive ? Number(hours) : 0, allowance: Number(allowance) })
  }

  return (
    <form
      noValidate
      aria-label={name}
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <fieldset className="emp-panel emp-field-row" disabled={!canEdit}>
        <legend>{name}</legend>
        <label>
          {text('wageType')}{' '}
          <select value={type} onChange={(event) => setType(WAGE_TYPES.find((value) => value === event.target.value) ?? 'standard')}>
            {WAGE_TYPES.map((value) => (
              <option key={value} value={value}>
                {text(WAGE_KEYS[value])}
              </option>
            ))}
          </select>
        </label>{' '}
        <label>
          {text(isInclusive ? 'monthlyTotal' : 'base')}{' '}
          <input inputMode="numeric" value={amount} onChange={(event) => setAmount(event.target.value)} />
        </label>{' '}
        {isInclusive && (
          <label>
            {text('includedHours')} <input inputMode="numeric" value={hours} onChange={(event) => setHours(event.target.value)} />
          </label>
        )}{' '}
        <label>
          {text('allowance')} <input inputMode="numeric" value={allowance} onChange={(event) => setAllowance(event.target.value)} />
        </label>{' '}
        {canEdit && (
          <button type="submit" disabled={disabled}>
            {text('save')}
          </button>
        )}
        {error !== '' && <p role="alert">{error}</p>}
      </fieldset>
    </form>
  )
}
