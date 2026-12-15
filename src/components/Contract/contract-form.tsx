import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import type { ContractValues } from '../../services/contract-api'
import { useContractText } from '../../locales/contract-text'
import { useContractApi } from '../../hooks/useContract'
import { CONTRACT_KEY } from '../../configs/query-keys'

interface ContractFormProps {
  title: string
  initial: ContractValues
  disabled: boolean
  onSubmit: (values: ContractValues, reset: () => void) => void
}

/** 계약 등록과 수정 */
export function ContractForm({ title, initial, disabled, onSubmit }: ContractFormProps) {
  const text = useContractText()
  const api = useContractApi()
  const options = useQuery({ queryKey: [...CONTRACT_KEY, 'options'], queryFn: ({ signal }) => api.options(signal) })
  const [values, setValues] = useState(initial)
  const change = (next: Partial<ContractValues>) => setValues((current) => ({ ...current, ...next }))

  return (
    <form
      className="emp-op-form emp-flow emp-panel"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit(values, () => setValues(initial))
      }}
    >
      <h3>{title}</h3>
      <label>
        {text('title')} <input maxLength={60} value={values.title} onChange={(event) => change({ title: event.target.value })} />
      </label>{' '}
      <label>
        {text('partner')}{' '}
        <select value={values.partnerId} onChange={(event) => change({ partnerId: event.target.value })}>
          <option value="">{text('choose')}</option>
          {(options.data?.partners ?? []).map((partner) => (
            <option key={partner.id} value={partner.id}>
              {partner.name}
            </option>
          ))}
        </select>
      </label>{' '}
      <label>
        {text('startDate')} <input type="date" value={values.startDate} onChange={(event) => change({ startDate: event.target.value })} />
      </label>{' '}
      <label>
        {text('endDate')} <input type="date" value={values.endDate} onChange={(event) => change({ endDate: event.target.value })} />
      </label>{' '}
      <label>
        {text('amount')}{' '}
        <input type="number" min={0} value={values.amount} onChange={(event) => change({ amount: Number(event.target.value) })} />
      </label>{' '}
      <label>
        {text('memo')} <input maxLength={200} value={values.memo} onChange={(event) => change({ memo: event.target.value })} />
      </label>{' '}
      <button
        type="submit"
        disabled={
          disabled || values.title.trim() === '' || values.partnerId === '' || values.startDate === '' || values.endDate < values.startDate
        }
      >
        {text('save')}
      </button>
      {options.isError && <p role="alert">{text('loadFailed')}</p>}
    </form>
  )
}
