import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { PageHeader } from '../Header'
import { usePayrollText } from '../../payroll/payroll-text'
import { RATE_KEYS } from '../../payroll/payroll-types'
import type { Rates } from '../../payroll/payroll-types'
import { usePayrollAction, usePayrollApi } from '../../hooks/usePayroll'
import { WageForm } from '../../payroll/wage-form'
import { PAYROLL_KEY } from '../../configs/query-keys'

/** 급여 설정: 직원별 임금 방식과 금액, 공제 요율. canEdit는 표시용이며 서버가 권한을 검증한다 */
export function PayrollSettingsPage({ canEdit }: { canEdit: boolean }) {
  const text = usePayrollText()
  const api = usePayrollApi()
  const settings = useQuery({ queryKey: [...PAYROLL_KEY, 'settings'], queryFn: ({ signal }) => api.settings(signal) })
  const action = usePayrollAction()

  return (
    <section aria-labelledby="payroll-settings-title">
      <PageHeader titleId="payroll-settings-title" title={text('settingsTitle')} />
      <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
      {settings.isPending && <p role="status">{text('loading')}</p>}
      {settings.isError && <p role="alert">{text('loadFailed')}</p>}
      {settings.data !== undefined && (
        <>
          <h3>{text('wageTitle')}</h3>
          <p>{text('inclusiveHelp')}</p>
          {settings.data.employees.map((employee) => (
            <WageForm
              key={employee.userId}
              name={employee.name}
              initial={employee.wage}
              canEdit={canEdit}
              disabled={action.isPending}
              onSave={(wage) => action.run(() => api.setWage(employee.userId, wage))}
            />
          ))}
          <h3>{text('ratesTitle')}</h3>
          <p className="emp-notice">{text('sampleRateNotice')}</p>
          <RatesForm
            initial={settings.data.rates}
            canEdit={canEdit}
            disabled={action.isPending}
            onSave={(rates) => action.run(() => api.setRates(rates))}
          />
        </>
      )}
    </section>
  )
}

interface RatesFormProps {
  initial: Rates
  canEdit: boolean
  disabled: boolean
  onSave: (rates: Rates) => void
}

function RatesForm({ initial, canEdit, disabled, onSave }: RatesFormProps) {
  const text = usePayrollText()
  const [rates, setRates] = useState(initial)

  return (
    <form
      className="emp-panel"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        onSave(rates)
      }}
    >
      <fieldset disabled={!canEdit}>
        <div className="emp-grid-fields">
          {RATE_KEYS.map((key) => (
            <label key={key}>
              {text(key)} (%){' '}
              <input
                type="number"
                min={0}
                max={100}
                step="0.001"
                value={rates[key]}
                onChange={(event) => setRates((current) => ({ ...current, [key]: Number(event.target.value) }))}
              />
            </label>
          ))}
        </div>
        {canEdit && (
          <button type="submit" disabled={disabled}>
            {text('save')}
          </button>
        )}
      </fieldset>
    </form>
  )
}
