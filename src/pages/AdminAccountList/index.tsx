import { translateRegistered } from '../../i18n/translate-label'
import { useQueryClient } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../components/Badge'
import { useLiveSearch } from '../../hooks/useLiveSearch'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { formatDateTime } from '../../utils/format-date-time'
import { formatRelativeTime } from '../../utils/format-relative-time'
import { AccountForm, HistoryButton, HistoryPanel, LockAction, Pager, ResetAction } from '../../components/AdminAccount'
import { DEFAULT_PAGE_SIZE } from '../../configs/admin-account-config'
import { useAdminAccountText } from '../../locales/admin-account-text'
import type { Account } from '../../types/admin-account-types'
import { useAccounts } from '../../hooks/useAdminAccounts'
import { ACCOUNTS_KEY } from '../../configs/query-keys'

interface AccountListPageProps {
  /** 등록, 수정, 잠금, 초기화를 보일지. 화면 편의일 뿐이며 서버가 쓰기 권한을 최종으로 검증한다. 기본은 보기만 */
  canEdit?: boolean | undefined
  /** 로그인한 본인의 계정 번호. 본인 행에는 잠금과 비밀번호 초기화를 보이지 않는다 */
  currentAccountId?: string | undefined
  pageSize?: number | undefined
}

/**
 * 관리자 계정 목록. 검색, 쪽 이동, 등록과 수정, 잠금과 초기화(고른 옵션), 로그인 이력(고른 옵션).
 * 불러오지 못하거나 응답 모양이 다르면 표 없이 오류와 다시 시도만 보인다.
 */
export function AccountListPage({ canEdit = false, currentAccountId, pageSize = DEFAULT_PAGE_SIZE }: AccountListPageProps) {
  const text = useAdminAccountText()
  const queryClient = useQueryClient()
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [editor, setEditor] = useState<{ account: Account | null } | null>(null)
  const [historyFor, setHistoryFor] = useState<Account | null>(null)
  const [notice, setNotice] = useState('')
  const accounts = useAccounts(query, page, pageSize)

  const refresh = () => queryClient.invalidateQueries({ queryKey: ACCOUNTS_KEY })

  const keywordSearch = useLiveSearch(query, (keyword) => {
    setQuery(keyword)
    setPage(1)
    setHistoryFor(null)
  })

  const search = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    keywordSearch.submit()
  }

  const changed = (message: string) => {
    setNotice(message)
    void refresh()
  }

  return (
    <section aria-labelledby="admin-account-title">
      <PageHeader titleId="admin-account-title" title={text('manageTitle')} />
      <form onSubmit={search} role="search" className="emp-toolbar">
        <label>
          {text('searchLabel')}{' '}
          <input
            type="search"
            name="query"
            value={keywordSearch.draft}
            placeholder={text('searchHint')}
            onChange={(event) => keywordSearch.setDraft(event.target.value)}
          />
        </label>
        <button type="submit">{text('searchButton')}</button>
        {canEdit && (
          <>
            <button
              type="button"
              className="emp-button--primary"
              onClick={() => {
                setNotice('')
                setEditor({ account: null })
              }}
            >
              {text('addAccount')}
            </button>
          </>
        )}
      </form>

      {accounts.isPending && <p role="status">{text('loading')}</p>}
      {accounts.isError && (
        <div>
          <p role="alert">{text('loadFailed')}</p>
          <button type="button" onClick={() => void accounts.refetch()}>
            {text('retry')}
          </button>
        </div>
      )}
      {accounts.data !== undefined && accounts.data.items.length === 0 && <p className="emp-empty">{text('noAccounts')}</p>}
      {accounts.data !== undefined && accounts.data.items.length > 0 && (
        <div className="emp-table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">{text('loginId')}</th>
                <th scope="col">{text('name')}</th>
                <th scope="col">{text('email')}</th>
                <th scope="col">{text('role')}</th>
                <th scope="col">{text('status')}</th>
                <th scope="col">{text('lastLogin')}</th>
                <th scope="col">{text('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {accounts.data.items.map((account) => {
                const isSelf = account.id === currentAccountId
                return (
                  <tr key={account.id}>
                    <td>{account.loginId}</td>
                    <td>{account.name}</td>
                    <td>{account.email}</td>
                    <td>{translateRegistered(account.role.name)}</td>
                    <td>
                      <StatusBadge tone={account.locked ? 'danger' : 'ok'}>
                        {account.locked ? text('lockedMark') : text('active')}
                      </StatusBadge>
                    </td>
                    <td>
                      {account.lastLoginAt === null
                        ? text('never')
                        : `${formatDateTime(account.lastLoginAt)} (${formatRelativeTime(account.lastLoginAt)})`}
                    </td>
                    <td>
                      <span className="emp-row-actions">
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => {
                              setNotice('')
                              setEditor({ account })
                            }}
                          >
                            {text('edit')}
                          </button>
                        )}
                        {canEdit && !isSelf && <LockAction account={account} onChanged={changed} />}
                        {canEdit && !isSelf && <ResetAction account={account} onChanged={changed} />}
                        <HistoryButton
                          isOpen={historyFor?.id === account.id}
                          onToggle={() => setHistoryFor((current) => (current?.id === account.id ? null : account))}
                        />
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      {accounts.data !== undefined && <Pager page={page} pageSize={pageSize} total={accounts.data.total} onChange={setPage} />}

      {historyFor !== null && (
        <section className="emp-panel" aria-label={`${text('history')}: ${historyFor.name}`}>
          <h3>
            {text('history')}: {historyFor.name}
          </h3>
          <HistoryPanel key={historyFor.id} accountId={historyFor.id} />
        </section>
      )}

      {canEdit && editor !== null && (
        <AccountForm
          key={editor.account?.id ?? 'new'}
          account={editor.account}
          onSaved={() => {
            setEditor(null)
            changed(text('saved'))
          }}
          onCancel={() => setEditor(null)}
        />
      )}
      <p role="status">{notice}</p>
    </section>
  )
}
