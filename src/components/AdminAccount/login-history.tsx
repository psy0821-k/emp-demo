import { useState } from 'react'
import { StatusBadge } from '../Badge'
import { DEFAULT_PAGE_SIZE } from '../../configs/admin-account-config'
import { useAdminAccountText } from '../../locales/admin-account-text'
import { formatDateTime } from '../../utils/format-date-time'
import { Pager } from './pager'
import { useLoginHistory } from '../../hooks/useLoginHistory'

interface LoginHistoryProps {
  accountId: string
  pageSize?: number | undefined
}

/** 계정의 로그인 이력(시각, IP, 결과, 사유). 불러오지 못하면 표 없이 오류와 다시 시도만 보인다 */
export function LoginHistory({ accountId, pageSize = DEFAULT_PAGE_SIZE }: LoginHistoryProps) {
  const text = useAdminAccountText()
  const [page, setPage] = useState(1)
  const history = useLoginHistory(accountId, page, pageSize)

  if (history.isPending) return <p role="status">{text('loading')}</p>
  if (history.isError) {
    return (
      <div>
        <p role="alert">{text('historyLoadFailed')}</p>
        <button type="button" onClick={() => void history.refetch()}>
          {text('retry')}
        </button>
      </div>
    )
  }
  return (
    <div>
      {history.data.items.length === 0 ? (
        <p className="emp-empty">{text('noHistory')}</p>
      ) : (
        <div className="emp-table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">{text('time')}</th>
                <th scope="col">{text('ip')}</th>
                <th scope="col">{text('result')}</th>
                <th scope="col">{text('reason')}</th>
              </tr>
            </thead>
            <tbody>
              {history.data.items.map((record, index) => (
                <tr key={`${index}-${record.at}`}>
                  <td>{formatDateTime(record.at)}</td>
                  <td>{record.ip}</td>
                  <td>
                    <StatusBadge tone={record.success ? 'ok' : 'danger'}>{record.success ? text('success') : text('failure')}</StatusBadge>
                  </td>
                  <td>{record.reason ?? ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager page={page} pageSize={pageSize} total={history.data.total} onChange={setPage} />
    </div>
  )
}
