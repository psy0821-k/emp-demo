import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../components/Badge'
import { useState } from 'react'
import { Link } from 'react-router'
import { CONTRACT_STATUSES, EMPTY_CONTRACT } from '../../services/contract-api'
import { CONTRACT_ROUTES } from '../../configs/contract-config'
import { ContractForm } from '../../components/Contract'
import { useContractText } from '../../locales/contract-text'
import { useContractAction, useContractApi } from '../../hooks/useContract'
import { formatAmount, formatDay } from '../../utils/format-region'
import { TableHead } from '../../components/TableHead'
import { CONTRACT_KEY } from '../../configs/query-keys'

const COLUMNS = ['title', 'partner', 'period', 'amount', 'status'] as const

/** 계약 상태의 색 */
const STATUS_TONES = { upcoming: 'info', active: 'ok', expiring: 'warn', expired: 'danger', terminated: 'neutral' } as const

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
      <PageHeader titleId="contract-title" title={text('pageTitle')} />
      {canEdit && (
        <ContractForm
          title={text('newContract')}
          initial={EMPTY_CONTRACT}
          disabled={action.isPending}
          onSubmit={(values, reset) => action.run(() => api.add(values), reset)}
        />
      )}
      <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
      <div className="emp-toolbar">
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
      </div>
      {list.isPending && <p role="status">{text('loading')}</p>}
      {list.isError && <p role="alert">{text('loadFailed')}</p>}
      {list.data !== undefined && rows.length === 0 && <p className="emp-empty">{text('empty')}</p>}
      {rows.length > 0 && (
        <div className="emp-table-wrap">
          <table>
            <TableHead columns={COLUMNS} text={text} />
            <tbody>
              {rows.map((contract) => (
                <tr key={contract.id}>
                  <td>
                    <Link to={CONTRACT_ROUTES.detail.replace(':id', encodeURIComponent(contract.id))}>{contract.title}</Link>
                  </td>
                  <td>{contract.partnerName}</td>
                  <td>
                    {formatDay(contract.startDate)} ~ {formatDay(contract.endDate)}
                  </td>
                  <td className="emp-num">{formatAmount(contract.amount)}</td>
                  <td>
                    <StatusBadge tone={STATUS_TONES[contract.status]}>{text(contract.status)}</StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
