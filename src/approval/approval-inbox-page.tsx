import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../page-layout/page-header'
import { StatusBadge } from '../page-layout/status-badge'
import { Link, useSearchParams } from 'react-router'
import { APPROVAL_ROUTES, approvalDetailRoute } from './approval-config'
import { useApprovalText } from './approval-text'
import type { ApprovalBox } from './approval-types'
import { APPROVAL_KEY, useApprovalApi } from './use-approval'

const BOXES = [
  { id: 'todo', label: 'boxTodo' },
  { id: 'mine', label: 'boxMine' },
] as const
const COLUMNS = ['number', 'formType', 'title', 'requester', 'createdAt', 'status'] as const
const FORM_KEYS = { general: 'formGeneral', leave: 'formLeave', expense: 'formExpense' } as const
const STATUS_KEYS = { pending: 'statusPending', approved: 'statusApproved', rejected: 'statusRejected', withdrawn: 'statusWithdrawn' } as const
const STATUS_TONES = { pending: 'warn', approved: 'ok', rejected: 'danger', withdrawn: 'neutral' } as const

/** 결재함. 내가 결재할 차례인 문서와 내가 올린 문서를 나눠 보여 준다. 고른 칸은 주소에 담는다 */
export function ApprovalInboxPage() {
  const text = useApprovalText()
  const api = useApprovalApi()
  const [params, setParams] = useSearchParams()
  const box: ApprovalBox = params.get('box') === 'mine' ? 'mine' : 'todo'
  const list = useQuery({ queryKey: [...APPROVAL_KEY, 'list', box], queryFn: ({ signal }) => api.list(box, signal) })

  return (
    <section aria-labelledby="approval-inbox-title">
      <PageHeader titleId="approval-inbox-title" title={text('inboxTitle')}>
        <Link to={APPROVAL_ROUTES.write} className="emp-button emp-button--primary">
          {text('write')}
        </Link>
      </PageHeader>
      <div role="group" aria-label={text('inboxTitle')} className="emp-tabs">
        {BOXES.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={box === id} onClick={() => setParams({ box: id }, { replace: true })}>
            {text(label)}
          </button>
        ))}
      </div>
      {list.isPending && <p role="status">{text('loading')}</p>}
      {list.isError && <p role="alert">{text('loadFailed')}</p>}
      {list.data?.items.length === 0 && <p className="emp-empty">{text('empty')}</p>}
      {list.data !== undefined && list.data.items.length > 0 && (
        <div className="emp-table-wrap">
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
            {list.data.items.map((approval) => (
              <tr key={approval.id}>
                <td>{approval.number}</td>
                <td>{text(FORM_KEYS[approval.form])}</td>
                <td>
                  <Link to={approvalDetailRoute(approval.id)}>{approval.title}</Link>
                </td>
                <td>{approval.requesterName}</td>
                <td>{approval.createdAt}</td>
                <td>
                  <StatusBadge tone={STATUS_TONES[approval.status]}>{text(STATUS_KEYS[approval.status])}</StatusBadge>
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
