import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { PageHeader } from '../Header'
import { JournalForm } from '../../components/Accounting'
import { TableHead } from '../../components/TableHead'
import { ACCOUNTING_KEY } from '../../configs/query-keys'
import { useAccountingAction, useAccountingApi } from '../../hooks/useAccounting'
import { useAccountingText } from '../../locales/accounting-text'
import type { Journal } from '../../types/accounting-types'
import { currentMonthKey } from '../../utils/date-key'
import { formatAmount, formatDay } from '../../utils/format-region'

const BALANCE_COLUMNS = ['code', 'account', 'debit', 'credit', 'balance'] as const
const LEDGER_COLUMNS = ['date', 'description', 'debit', 'credit', 'balance'] as const
const JOURNAL_COLUMNS = ['date', 'description', 'source', 'account', 'debit', 'credit'] as const
const SOURCE_TEXT_KEYS = { manual: 'sourceManual', payroll: 'sourcePayroll', reversal: 'sourceReversal' } as const

const amountOf = (value: number) => (value === 0 ? '' : formatAmount(value))

/** 회계 원장: 시산표, 계정별 원장, 전표 목록과 작성 */
export function AccountingPage({ canEdit }: { canEdit: boolean }) {
  const text = useAccountingText()
  const api = useAccountingApi()
  const action = useAccountingAction()
  const [month, setMonth] = useState(() => currentMonthKey())
  const [code, setCode] = useState('')
  const isMonthChosen = month !== ''

  const accounts = useQuery({ queryKey: [...ACCOUNTING_KEY, 'accounts'], queryFn: ({ signal }) => api.accounts(signal) })
  const balance = useQuery({
    queryKey: [...ACCOUNTING_KEY, 'balance', month],
    queryFn: ({ signal }) => api.trialBalance(month, signal),
    enabled: isMonthChosen,
  })
  const journals = useQuery({
    queryKey: [...ACCOUNTING_KEY, 'journals', month],
    queryFn: ({ signal }) => api.journals(month, signal),
    enabled: isMonthChosen,
  })
  const ledger = useQuery({
    queryKey: [...ACCOUNTING_KEY, 'ledger', code, month],
    queryFn: ({ signal }) => api.ledger(code, month, signal),
    enabled: isMonthChosen && code !== '',
  })

  return (
    <section aria-labelledby="accounting-title">
      <PageHeader titleId="accounting-title" title={text('pageTitle')} />
      <div className="emp-toolbar">
        <label>
          {text('month')} <input type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
        </label>
      </div>
      {(balance.isLoading || journals.isLoading) && <p role="status">{text('loading')}</p>}
      {(balance.isError || journals.isError || ledger.isError) && <p role="alert">{text('loadFailed')}</p>}

      {balance.data !== undefined && balance.data.rows.length > 0 && (
        <div className="emp-table-wrap">
          <table>
            <caption>{text('trialBalance')}</caption>
            <TableHead columns={BALANCE_COLUMNS} text={text} />
            <tbody>
              {balance.data.rows.map((row) => (
                <tr key={row.code}>
                  <td>{row.code}</td>
                  <td>
                    <button type="button" aria-pressed={row.code === code} onClick={() => setCode(row.code)}>
                      {row.name}
                    </button>
                  </td>
                  <td className="emp-num">{amountOf(row.debit)}</td>
                  <td className="emp-num">{amountOf(row.credit)}</td>
                  <td className="emp-num">{formatAmount(row.balance)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" colSpan={2}>
                  {text('sum')}
                </th>
                <td className="emp-num">{formatAmount(balance.data.totalDebit)}</td>
                <td className="emp-num">{formatAmount(balance.data.totalCredit)}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      {ledger.data !== undefined && (
        <div className="emp-table-wrap">
          <table>
            <caption>
              {text('ledgerTitle')} · {ledger.data.account.name} · {text('opening')} {formatAmount(ledger.data.opening)}
            </caption>
            <TableHead columns={LEDGER_COLUMNS} text={text} />
            <tbody>
              {ledger.data.lines.map((line, index) => (
                <tr key={`${line.journalId}-${index}`}>
                  <td>{formatDay(line.date)}</td>
                  <td>{line.description}</td>
                  <td className="emp-num">{amountOf(line.debit)}</td>
                  <td className="emp-num">{amountOf(line.credit)}</td>
                  <td className="emp-num">{formatAmount(line.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {journals.data?.length === 0 && <p className="emp-empty">{text('empty')}</p>}
      {journals.data !== undefined && journals.data.length > 0 && <JournalTable journals={journals.data} />}

      {canEdit && (
        <>
          <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
          <JournalForm
            accounts={accounts.data ?? []}
            disabled={action.isPending}
            onSubmit={(journal, reset) => action.run(() => api.write(journal), reset)}
          />
        </>
      )}
    </section>
  )
}

function JournalTable({ journals }: { journals: Journal[] }) {
  const text = useAccountingText()
  return (
    <div className="emp-table-wrap">
      <table>
        <caption>{text('journals')}</caption>
        <TableHead columns={JOURNAL_COLUMNS} text={text} />
        <tbody>
          {journals.flatMap((journal) =>
            journal.lines.map((line, index) => (
              <tr key={`${journal.id}-${index}`}>
                <td>{index === 0 ? formatDay(journal.date) : ''}</td>
                <td>{index === 0 ? journal.description : line.detail}</td>
                <td>{index === 0 ? text(SOURCE_TEXT_KEYS[journal.source]) : ''}</td>
                <td>{line.accountName}</td>
                <td className="emp-num">{amountOf(line.debit)}</td>
                <td className="emp-num">{amountOf(line.credit)}</td>
              </tr>
            )),
          )}
        </tbody>
      </table>
    </div>
  )
}
