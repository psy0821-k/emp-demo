import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../page-layout/status-badge'
import { useMemo, useState } from 'react'
import { createSupplyApi } from '../../services/supply-api'
import type { SupplyValues } from '../../services/supply-api'
import { useSupplyConnection } from '../../contexts/SupplyContext'
import { useSupplyText } from '../../supply/supply-text'
import { SupplyUsage } from '../../supply/supply-usage'
import { TableHead } from '../../page-layout/table-head'

const KEY = ['supplies'] as const
const COLUMNS = ['requestedAt', 'department', 'item', 'quantity', 'requester', 'note', 'status'] as const
const EMPTY: SupplyValues = { departmentId: '', itemId: '', quantity: 1, note: '' }

/** 부서별 공급: 물품 요청, 지급과 반려, 월별 사용량. 지급과 반려는 canEdit(서버가 권한을 검증한다) */
export function SupplyPage({ canEdit }: { canEdit: boolean }) {
  const text = useSupplyText()
  const { client } = useSupplyConnection()
  const api = useMemo(() => createSupplyApi(client), [client])
  const queryClient = useQueryClient()
  const [values, setValues] = useState(EMPTY)
  const [reason, setReason] = useState('')
  const options = useQuery({ queryKey: [...KEY, 'options'], queryFn: ({ signal }) => api.options(signal) })
  const list = useQuery({ queryKey: [...KEY, 'list'], queryFn: ({ signal }) => api.list(signal) })
  const action = useMutation({
    mutationFn: (request: () => Promise<void>) => request(),
    // 재고 화면의 수량도 바뀌므로 모두 다시 받는다
    onSettled: () => queryClient.invalidateQueries(),
  })
  const change = (next: Partial<SupplyValues>) => setValues((current) => ({ ...current, ...next }))
  const isComplete = values.departmentId !== '' && values.itemId !== '' && values.quantity >= 1

  return (
    <section aria-labelledby="supply-title">
      <PageHeader titleId="supply-title" title={text('pageTitle')} />
      <form
        className="emp-toolbar"
        onSubmit={(event) => {
          event.preventDefault()
          action.mutate(() => api.request(values), { onSuccess: () => setValues(EMPTY) })
        }}
      >
        <label>
          {text('department')}{' '}
          <select value={values.departmentId} onChange={(event) => change({ departmentId: event.target.value })}>
            <option value="">{text('choose')}</option>
            {options.data?.departments.map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {text('item')}{' '}
          <select value={values.itemId} onChange={(event) => change({ itemId: event.target.value })}>
            <option value="">{text('choose')}</option>
            {options.data?.items.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({text('available')} {item.available})
              </option>
            ))}
          </select>
        </label>
        <label>
          {text('quantity')}{' '}
          <input type="number" min={1} value={values.quantity} onChange={(event) => change({ quantity: Number(event.target.value) })} />
        </label>
        <label>
          {text('note')} <input maxLength={200} value={values.note} onChange={(event) => change({ note: event.target.value })} />
        </label>
        <button type="submit" disabled={action.isPending || !isComplete}>
          {text('request')}
        </button>
      </form>
      {action.isError && <p role="alert">{text('actionFailed')}</p>}
      {(list.isError || options.isError) && <p role="alert">{text('loadFailed')}</p>}
      {list.isPending && <p role="status">{text('loading')}</p>}
      {canEdit && (
        <p>
          <label>
            {text('rejectReason')} <input maxLength={200} value={reason} onChange={(event) => setReason(event.target.value)} />
          </label>
        </p>
      )}
      {list.data?.items.length === 0 && <p className="emp-empty">{text('empty')}</p>}
      {list.data !== undefined && list.data.items.length > 0 && (
        <div className="emp-table-wrap">
          <table>
            <TableHead columns={COLUMNS} text={text} />
            <tbody>
              {list.data.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.requestedAt}</td>
                  <td>{item.departmentName}</td>
                  <td>{item.itemName}</td>
                  <td className="emp-num">{item.quantity}</td>
                  <td>{item.requesterName}</td>
                  <td>{item.note}</td>
                  <td>
                    <StatusBadge tone={item.status === 'requested' ? 'warn' : 'neutral'}>{text(item.status)}</StatusBadge>
                    {item.reason !== '' && ` (${item.reason})`}
                    {canEdit && item.status === 'requested' && (
                      <span className="emp-row-actions">
                        <button type="button" disabled={action.isPending} onClick={() => action.mutate(() => api.issue(item.id))}>
                          {text('issue')}
                        </button>
                        <button
                          type="button"
                          className="emp-button--danger"
                          disabled={action.isPending || reason.trim() === ''}
                          onClick={() => action.mutate(() => api.reject(item.id, reason), { onSuccess: () => setReason('') })}
                        >
                          {text('reject')}
                        </button>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <SupplyUsage api={api} />
    </section>
  )
}
