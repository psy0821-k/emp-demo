import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../components/Badge'
import { ShiftBadge } from '../../components/Attendance'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { APPROVAL_ROUTES } from '../../configs/approval-config'
import { useApprovalText } from '../../locales/approval-text'
import type { Approval } from '../../types/approval-types'
import { useApprovalApi } from '../../hooks/useApproval'
import { formatAmount, formatDay } from '../../utils/format-region'
import { isSafeId } from '../../api/safe-id'
import { FORM_KEYS, STATUS_KEYS, STATUS_TONES, LEAVE_KEYS } from '../../components/Approval'
import { APPROVAL_KEY } from '../../configs/query-keys'

const STEP_TONES = { waiting: 'warn', approved: 'ok', rejected: 'danger' } as const
const STEP_KEYS = { waiting: 'stepWaiting', approved: 'stepApproved', rejected: 'statusRejected' } as const

/** 결재 문서 한 건. 내용과 단계별 결과를 보고, 할 수 있는 일의 버튼만 보여 준다 */
export function ApprovalDetailPage() {
  const text = useApprovalText()
  const api = useApprovalApi()
  const { id = '' } = useParams()
  const detail = useQuery({
    queryKey: [...APPROVAL_KEY, 'detail', id],
    queryFn: ({ signal }) => api.detail(id, signal),
    enabled: isSafeId(id),
  })
  const failed = !isSafeId(id) || detail.isError

  return (
    <section aria-labelledby="approval-detail-title">
      <PageHeader titleId="approval-detail-title" title={text('detailTitle')}>
        <Link to={APPROVAL_ROUTES.inbox} className="emp-button">
          {text('backToList')}
        </Link>
      </PageHeader>
      {failed && <p role="alert">{text('loadFailed')}</p>}
      {!failed && detail.isPending && <p role="status">{text('loading')}</p>}
      {detail.data !== undefined && (
        <>
          <ApprovalBody approval={detail.data} />
          <ApprovalActions approval={detail.data} />
        </>
      )}
    </section>
  )
}

function ApprovalBody({ approval }: { approval: Approval }) {
  const text = useApprovalText()
  const { leave, expense } = approval
  return (
    <div className="emp-panel">
      <h3>{approval.title}</h3>
      <p className="emp-summary">
        {approval.number} · {text(FORM_KEYS[approval.form])} · {approval.requesterName} · {formatDay(approval.createdAt)} ·{' '}
        <StatusBadge tone={STATUS_TONES[approval.status]}>{text(STATUS_KEYS[approval.status])}</StatusBadge>
      </p>
      {leave !== null && (
        <p>
          {text(LEAVE_KEYS[leave.type])}: {formatDay(leave.startDate)} ~ {formatDay(leave.endDate)}
        </p>
      )}
      {expense !== null && (
        <p>
          {formatDay(expense.usedAt)} · {expense.category} · {formatAmount(expense.amount)}
          {expense.receipt !== undefined && (
            <>
              {' · '}
              <a href={expense.receipt.dataUrl} download={expense.receipt.name}>
                {text('receipt')}
              </a>
            </>
          )}
        </p>
      )}
      <p className="emp-prose">{approval.content}</p>
      <h4>{text('stepsTitle')}</h4>
      <ol className="emp-steps">
        {approval.steps.map((step) => (
          <li key={step.approverId}>
            <strong>{step.approverName}</strong>
            <StatusBadge tone={STEP_TONES[step.status]}>{text(STEP_KEYS[step.status])}</StatusBadge>
            {step.decidedAt !== null && ` · ${step.decidedAt}`}
            {step.reason !== '' && ` · ${step.reason}`}
          </li>
        ))}
      </ol>
    </div>
  )
}

/** 승인하면 부족해지는 근무 */
function CoverageNotice({ coverage }: { coverage: NonNullable<Approval['coverage']> }) {
  const text = useApprovalText()
  if (!coverage.linked) return <p className="emp-summary">{text('coverageUnlinked')}</p>
  if (coverage.shortages.length === 0) return null
  return (
    <div className="emp-panel" role="region" aria-labelledby="coverage-title">
      <h4 id="coverage-title">{text('shortageTitle')}</h4>
      <ul>
        {coverage.shortages.map((shortage) => (
          <li key={shortage.date}>
            {formatDay(shortage.date)} <ShiftBadge shift={shortage.shift} /> {text('shortageRemaining')} {shortage.remaining} /{' '}
            {text('shortageMinimum')} {shortage.minimum}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** 승인, 반려, 회수, 복사. 버튼 표시는 편의이며 서버가 다시 확인한다 */
function ApprovalActions({ approval }: { approval: Approval }) {
  const text = useApprovalText()
  const api = useApprovalApi()
  const queryClient = useQueryClient()
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const action = useMutation({
    mutationFn: (request: () => Promise<void>) => request(),
    onSuccess: () => setError(''),
    onError: () => setError(text('actionFailed')),
    // 다른 사람이 먼저 처리해 거절됐을 수 있으므로 성공과 실패 모두 다시 받는다
    onSettled: () => queryClient.invalidateQueries({ queryKey: APPROVAL_KEY }),
  })
  const hasShortage = (approval.coverage?.shortages.length ?? 0) > 0
  const approve = () => {
    if (hasShortage && reason.trim() === '') setError(text('errShortageReason'))
    else action.mutate(() => api.decide(approval.id, 'approve', reason))
  }
  const reject = () => {
    if (reason.trim() === '') setError(text('errReason'))
    else action.mutate(() => api.decide(approval.id, 'reject', reason))
  }

  return (
    <>
      {approval.coverage !== undefined && <CoverageNotice coverage={approval.coverage} />}
      {approval.canDecide && (
        <div className="emp-toolbar">
          <button type="button" className="emp-button--primary" disabled={action.isPending} onClick={approve}>
            {text('approve')}
          </button>
          <label>
            {text(hasShortage ? 'decisionReason' : 'rejectReason')}{' '}
            <input maxLength={200} value={reason} onChange={(event) => setReason(event.target.value)} />
          </label>
          <button type="button" className="emp-button--danger" disabled={action.isPending} onClick={reject}>
            {text('reject')}
          </button>
        </div>
      )}
      {approval.canWithdraw && (
        <button type="button" disabled={action.isPending} onClick={() => action.mutate(() => api.withdraw(approval.id))}>
          {text('withdraw')}
        </button>
      )}
      {approval.canCopy && (
        <Link to={`${APPROVAL_ROUTES.write}?from=${encodeURIComponent(approval.id)}`} className="emp-button">
          {text('copy')}
        </Link>
      )}
      <p role="alert">{error}</p>
    </>
  )
}
