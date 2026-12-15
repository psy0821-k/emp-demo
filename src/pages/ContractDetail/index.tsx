import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ContractAttachment } from '../../contract/contract-attachment'
import { CONTRACT_ROUTES } from '../../contract/contract-config'
import { ContractForm } from '../../contract/contract-form'
import { useContractText } from '../../contract/contract-text'
import { useContractAction, useContractApi } from '../../hooks/useContract'
import { formatAmount } from '../../region/format-region'
import { CONTRACT_KEY } from '../../configs/query-keys'

/** 계약 한 건: 정보, 첨부, 갱신, 해지. 변경은 canEdit이고 해지한 계약은 보기만 한다 */
export function ContractDetailPage({ canEdit }: { canEdit: boolean }) {
  const text = useContractText()
  const api = useContractApi()
  const { id = '' } = useParams()
  const detail = useQuery({ queryKey: [...CONTRACT_KEY, 'detail', id], queryFn: ({ signal }) => api.detail(id, signal) })
  const action = useContractAction()
  const [endDate, setEndDate] = useState('')
  const [amount, setAmount] = useState('')
  const contract = detail.data
  const canChange = canEdit && contract !== undefined && contract.status !== 'terminated'

  return (
    <section aria-labelledby="contract-detail-title">
      <PageHeader titleId="contract-detail-title" title={contract?.title ?? text('pageTitle')}>
        <Link to={CONTRACT_ROUTES.list} className="emp-button">
          {text('back')}
        </Link>
      </PageHeader>
      {detail.isPending && <p role="status">{text('loading')}</p>}
      {detail.isError && <p role="alert">{text('loadFailed')}</p>}
      <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
      {contract !== undefined && (
        <>
          <p className="emp-panel">
            {contract.partnerName} · {contract.startDate} ~ {contract.endDate} · {formatAmount(contract.amount)} ·{' '}
            <strong>{text(contract.status)}</strong>
          </p>
          {contract.memo !== '' && <p>{contract.memo}</p>}
          <ContractAttachment
            contractId={contract.id}
            fileName={contract.fileName}
            canUpload={canChange}
            disabled={action.isPending}
            onUpload={(file) => action.run(() => api.attach(id, file))}
          />
          {canChange && (
            <>
              <form
                className="emp-op-form emp-flow emp-panel"
                onSubmit={(event) => {
                  event.preventDefault()
                  action.run(
                    () => api.renew(id, endDate, amount === '' ? contract.amount : Number(amount)),
                    () => setEndDate(''),
                  )
                }}
              >
                <h3>{text('renew')}</h3>
                <label>
                  {text('newEndDate')} <input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />
                </label>{' '}
                <label>
                  {text('newAmount')}{' '}
                  <input
                    type="number"
                    min={0}
                    placeholder={String(contract.amount)}
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                  />
                </label>{' '}
                <button type="submit" disabled={action.isPending || endDate <= contract.endDate}>
                  {text('renew')}
                </button>
              </form>
              <ContractForm
                key={`${contract.id}-${contract.endDate}`}
                title={text('editContract')}
                initial={{
                  title: contract.title,
                  partnerId: contract.partnerId,
                  startDate: contract.startDate,
                  endDate: contract.endDate,
                  amount: contract.amount,
                  memo: contract.memo,
                }}
                disabled={action.isPending}
                onSubmit={(values) => action.run(() => api.edit(id, values))}
              />
              <div className="emp-actions">
                <button
                  type="button"
                  className="emp-button--danger"
                  disabled={action.isPending}
                  onClick={() => action.run(() => api.terminate(id))}
                >
                  {text('terminate')}
                </button>
              </div>
            </>
          )}
          {contract.history.length > 0 && (
            <>
              <h3>{text('history')}</h3>
              <ul className="emp-row-list">
                {contract.history.map((period) => (
                  <li key={period.endDate}>
                    {period.startDate} ~ {period.endDate} · {formatAmount(period.amount)}
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </section>
  )
}
