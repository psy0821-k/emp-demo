import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'
import { CONTRACT_STATUSES, EMPTY_CONTRACT } from './contract-api'
import { CONTRACT_ROUTES } from './contract-config'
import { ContractForm } from './contract-form'
import { useContractText } from './contract-text'
import { CONTRACT_KEY, useContractAction, useContractApi } from './use-contract'
import { formatAmount } from '../region/format-region'

const COLUMNS = ['title', 'partner', 'period', 'amount', 'status'] as const

/** 계약 목록(종료일이 가까운 순)과 등록. 등록은 canEdit(서버가 권한을 검증한다) */
export function ContractPage({ canEdit }: { canEdit: boolean }) {
  const text = useContractText()
  const api = useContractApi()
  const list = useQuery({ queryKey: [...CONTRACT_KEY, 'list'], queryFn: ({ signal }) => api.list(signal) })
  const action = useContractAction()
  const [status, setStatus] = useState('')
  const rows = list.data?.items.filter((contract) => status === '' || contract.status === status) ?? []

  return (
    <section aria-labelledby="contract-title">
      <h2 id="contract-title">{text('pageTitle')}</h2>
      {canEdit && (
        <ContractForm
          title={text('newContract')}
          initial={EMPTY_CONTRACT}
          disabled={action.isPending}
          onSubmit={(values, reset) => action.run(() => api.add(values), reset)}
        />
      )}
      <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
      <label>
        {text('status')}{' '}
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">{text('all')}</option>
          {CONTRACT_STATUSES.map((value) => (
            <option key={value} value={value}>
              {text(value)}
            </option>
          ))}
        </select>
      </label>
      {list.isPending && <p role="status">{text('loading')}</p>}
      {list.isError && <p role="alert">{text('loadFailed')}</p>}
      {list.data !== undefined && rows.length === 0 && <p>{text('empty')}</p>}
      {rows.length > 0 && (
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
            {rows.map((contract) => (
              <tr key={contract.id}>
                <td>
                  <Link to={CONTRACT_ROUTES.detail.replace(':id', encodeURIComponent(contract.id))}>{contract.title}</Link>
                </td>
                <td>{contract.partnerName}</td>
                <td>
                  {contract.startDate} ~ {contract.endDate}
                </td>
                <td>{formatAmount(contract.amount)}</td>
                <td>{contract.status === 'expiring' ? <strong>{text(contract.status)}</strong> : text(contract.status)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
