import { formatDay } from '../../utils/format-region'
import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../components/Badge'
import { Link, useSearchParams } from 'react-router'
import { APPROVAL_ROUTES, approvalDetailRoute } from '../../configs/approval-config'
import { useApprovalText } from '../../locales/approval-text'
import type { ApprovalBox } from '../../types/approval-types'
import { useApprovalApi } from '../../hooks/useApproval'
import { FORM_KEYS, STATUS_KEYS, STATUS_TONES } from '../../components/Approval'
import { TableHead } from '../../components/TableHead'
import { APPROVAL_KEY } from '../../configs/query-keys'

const BOXES = [
  { id: 'todo', label: 'boxTodo' },
  { id: 'mine', label: 'boxMine' },
] as const
const COLUMNS = ['number', 'formType', 'title', 'requester', 'createdAt', 'status'] as const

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
            <TableHead columns={COLUMNS} text={text} />
            <tbody>
              {list.data.items.map((approval) => (
                <tr key={approval.id}>
                  <td>{approval.number}</td>
                  <td>{text(FORM_KEYS[approval.form])}</td>
                  <td>
                    <Link to={approvalDetailRoute(approval.id)}>{approval.title}</Link>
                  </td>
                  <td>{approval.requesterName}</td>
                  <td>{formatDay(approval.createdAt)}</td>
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
