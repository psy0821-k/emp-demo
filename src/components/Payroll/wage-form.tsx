import { useState } from 'react'
import { usePayrollText } from '../../locales/payroll-text'
import { WAGE_TYPES } from '../../types/payroll-types'
import type { Wage, WageType } from '../../types/payroll-types'
import { formatAmount } from '../../utils/format-region'

/** 연봉을 나누는 개월 수 */
const MONTHS = 12
const MAX_DEPENDENTS = 20
const WAGE_KEYS = { standard: 'wageStandard', inclusive: 'wageInclusive' } as const

interface WageFormProps {
  name: string
  initial: Wage | null
  canEdit: boolean
  disabled: boolean
  onSave: (wage: Wage) => void
}

/** 직원 한 명의 임금. 연봉을 받아 월 금액(연봉 ÷ 12)을 보여 주고, 포괄임금제는 포함된 초과 시간도 받는다 */
export function WageForm({ name, initial, canEdit, disabled, onSave }: WageFormProps) {
  const text = usePayrollText()
  const [type, setType] = useState<WageType>(initial?.type ?? 'standard')
  const [annual, setAnnual] = useState(initial === null ? '' : String(initial.annualSalary))
  const [hours, setHours] = useState(initial?.type === 'inclusive' ? String(initial.includedHours) : '')
  const [allowance, setAllowance] = useState(String(initial?.allowance ?? 0))
  const [meal, setMeal] = useState(String(initial?.mealAllowance ?? 0))
  const [dependents, setDependents] = useState(String(initial?.dependents ?? 1))
  const [children, setChildren] = useState(String(initial?.children ?? 0))
  const [error, setError] = useState('')
  const isInclusive = type === 'inclusive'
  const monthly = /^\d{1,10}$/.test(annual) ? Math.floor(Number(annual) / MONTHS) : undefined

  const submit = () => {
    const isAmountValid = /^[1-9]\d{0,9}$/.test(annual) && Number(annual) >= MONTHS && /^\d{1,9}$/.test(allowance)
    const isHoursValid = !isInclusive || (/^\d{1,3}$/.test(hours) && Number(hours) > 0)
    if (!isAmountValid || !isHoursValid || !/^\d{1,9}$/.test(meal)) return setError(text('errWage'))
    const family = Number(dependents)
    const isFamilyValid = /^\d{1,2}$/.test(dependents) && family >= 1 && family <= MAX_DEPENDENTS
    if (!isFamilyValid || !/^\d{1,2}$/.test(children) || Number(children) >= family) return setError(text('errFamily'))
    setError('')
    onSave({
      type,
      annualSalary: Number(annual),
      amount: Math.floor(Number(annual) / MONTHS),
      includedHours: isInclusive ? Number(hours) : 0,
      allowance: Number(allowance),
      mealAllowance: Number(meal),
      dependents: family,
      children: Number(children),
    })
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
          {text('annualSalary')} <input inputMode="numeric" value={annual} onChange={(event) => setAnnual(event.target.value)} />
        </label>{' '}
        <span>
          {text(isInclusive ? 'monthlyTotal' : 'monthlyPay')} <strong>{monthly === undefined ? '-' : formatAmount(monthly)}</strong>
        </span>{' '}
        {isInclusive && (
          <label>
            {text('includedHours')} <input inputMode="numeric" value={hours} onChange={(event) => setHours(event.target.value)} />
          </label>
        )}{' '}
        <label>
          {text('allowance')} <input inputMode="numeric" value={allowance} onChange={(event) => setAllowance(event.target.value)} />
        </label>{' '}
        <label>
          {text('mealAllowance')} <input inputMode="numeric" value={meal} onChange={(event) => setMeal(event.target.value)} />
        </label>{' '}
        <label>
          {text('dependents')} <input inputMode="numeric" value={dependents} onChange={(event) => setDependents(event.target.value)} />
        </label>{' '}
        <label>
          {text('children')} <input inputMode="numeric" value={children} onChange={(event) => setChildren(event.target.value)} />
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
