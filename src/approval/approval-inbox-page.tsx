import { useQuery } from '@tanstack/react-query'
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

/** 결재함. 내가 결재할 차례인 문서와 내가 올린 문서를 나눠 보여 준다. 고른 칸은 주소에 담는다 */
export function ApprovalInboxPage() {
  const text = useApprovalText()
  const api = useApprovalApi()
  const [params, setParams] = useSearchParams()
  const box: ApprovalBox = params.get('box') === 'mine' ? 'mine' : 'todo'
  const list = useQuery({ queryKey: [...APPROVAL_KEY, 'list', box], queryFn: ({ signal }) => api.list(box, signal) })

  return (
    <section aria-labelledby="approval-inbox-title">
      <h2 id="approval-inbox-title">{text('inboxTitle')}</h2>
      <p>
        <Link to={APPROVAL_ROUTES.write}>{text('write')}</Link>
      </p>
      <div role="group" aria-label={text('inboxTitle')}>
        {BOXES.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={box === id} onClick={() => setParams({ box: id }, { replace: true })}>
            {text(label)}
          </button>
        ))}
      </div>
      {list.isPending && <p role="status">{text('loading')}</p>}
      {list.isError && <p role="alert">{text('loadFailed')}</p>}
      {list.data?.items.length === 0 && <p>{text('empty')}</p>}
      {list.data !== undefined && list.data.items.length > 0 && (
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
                <td>{text(STATUS_KEYS[approval.status])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
