import { useState } from 'react'
import { JOURNAL_LINE_LIMITS } from '../../configs/accounting-config'
import { useAccountingText } from '../../locales/accounting-text'
import type { Account, JournalInput } from '../../types/accounting-types'
import { formatAmount } from '../../utils/format-region'

interface DraftLine {
  key: number
  accountCode: string
  debit: string
  credit: string
}

const emptyLine = (key: number): DraftLine => ({ key, accountCode: '', debit: '', credit: '' })
const initialLines = () => [emptyLine(0), emptyLine(1)]
const totalOf = (lines: DraftLine[], side: 'debit' | 'credit') => lines.reduce((sum, line) => sum + Number(line[side]), 0)

interface JournalFormProps {
  accounts: Account[]
  disabled: boolean
  onSubmit: (journal: JournalInput, reset: () => void) => void
}

/** 전표 작성. 차변 합과 대변 합이 같을 때만 저장한다 */
export function JournalForm({ accounts, disabled, onSubmit }: JournalFormProps) {
  const text = useAccountingText()
  const [date, setDate] = useState('')
  const [description, setDescription] = useState('')
  const [lines, setLines] = useState(initialLines)
  const debit = totalOf(lines, 'debit')
  const credit = totalOf(lines, 'credit')
  const isBalanced = debit > 0 && debit === credit

  const change = (key: number, patch: Partial<DraftLine>) =>
    setLines((current) => current.map((line) => (line.key === key ? { ...line, ...patch } : line)))

  return (
    <form
      aria-label={text('write')}
      onSubmit={(event) => {
        event.preventDefault()
        const journal = {
          date,
          description,
          lines: lines.map((line) => ({ accountCode: line.accountCode, debit: Number(line.debit), credit: Number(line.credit) })),
        }
        onSubmit(journal, () => {
          setDescription('')
          setLines(initialLines())
        })
      }}
    >
      <h2>{text('write')}</h2>
      <div className="emp-toolbar">
        <label>
          {text('date')} <input type="date" required value={date} onChange={(event) => setDate(event.target.value)} />
        </label>
        <label>
          {text('description')}{' '}
          <input required maxLength={100} value={description} onChange={(event) => setDescription(event.target.value)} />
        </label>
      </div>
      {lines.map((line, index) => (
        <div className="emp-toolbar" key={line.key}>
          <label>
            {text('account')} {index + 1}{' '}
            <select required value={line.accountCode} onChange={(event) => change(line.key, { accountCode: event.target.value })}>
              <option value="">{text('chooseAccount')}</option>
              {accounts.map((account) => (
                <option key={account.code} value={account.code}>
                  {account.code} {account.name}
                </option>
              ))}
            </select>
          </label>
          {(['debit', 'credit'] as const).map((side) => (
            <label key={side}>
              {text(side)} {index + 1}{' '}
              <input
                type="number"
                min={0}
                step={1}
                value={line[side]}
                onChange={(event) => change(line.key, { [side]: event.target.value })}
              />
            </label>
          ))}
          <button
            type="button"
            disabled={lines.length <= JOURNAL_LINE_LIMITS.min}
            onClick={() => setLines((current) => current.filter((item) => item.key !== line.key))}
          >
            {text('removeLine')}
          </button>
        </div>
      ))}
      <p>
        {text('debit')} {formatAmount(debit)} · {text('credit')} {formatAmount(credit)}
      </p>
      {!isBalanced && <p>{text('unbalanced')}</p>}
      <div className="emp-actions">
        <button
          type="button"
          disabled={lines.length >= JOURNAL_LINE_LIMITS.max}
          onClick={() => setLines((current) => [...current, emptyLine(Math.max(...current.map((line) => line.key)) + 1)])}
        >
          {text('addLine')}
        </button>
        <button type="submit" disabled={disabled || !isBalanced}>
          {text('save')}
        </button>
      </div>
    </form>
  )
}
