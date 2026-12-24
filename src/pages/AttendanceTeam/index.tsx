import { formatDay } from '../../utils/format-region'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { PageHeader } from '../Header'
import { formatMinutes, RecordTable } from '../../components/Attendance'
import { currentMonthKey } from '../../utils/date-key'
import { useAttendanceText } from '../../locales/attendance-text'
import type { AttendanceRecord, CorrectionValues } from '../../types/attendance-types'
import { useAttendanceAction, useAttendanceApi } from '../../hooks/useAttendance'
import { TableHead } from '../../components/TableHead'
import { ATTENDANCE_KEY } from '../../configs/query-keys'

const COLUMNS = ['employee', 'workDays', 'lateCount', 'earlyCount', 'overtime', 'usedLeave'] as const

/** 근태 현황: 직원별 월간 집계와 기록 정정. canEdit는 표시용이며 서버가 권한을 검증한다 */
export function TeamAttendancePage({ canEdit }: { canEdit: boolean }) {
  const text = useAttendanceText()
  const api = useAttendanceApi()
  const [month, setMonth] = useState(() => currentMonthKey())
  const [userId, setUserId] = useState('')
  const [editing, setEditing] = useState<AttendanceRecord | null>(null)
  const team = useQuery({
    queryKey: [...ATTENDANCE_KEY, 'team', month],
    queryFn: ({ signal }) => api.team(month, signal),
    enabled: month !== '',
  })
  const selected = team.data?.items.find((item) => item.userId === userId)

  return (
    <section aria-labelledby="team-attendance-title">
      <PageHeader titleId="team-attendance-title" title={text('teamTitle')} />
      <div className="emp-toolbar">
        <label>
          {text('month')} <input type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
        </label>
      </div>
      {team.isPending && <p role="status">{text('loading')}</p>}
      {team.isError && <p role="alert">{text('loadFailed')}</p>}
      {team.data !== undefined && (
        <div className="emp-table-wrap">
          <table>
            <TableHead columns={COLUMNS} text={text} />
            <tbody>
              {team.data.items.map((item) => (
                <tr key={item.userId}>
                  <th scope="row">
                    <button type="button" aria-pressed={item.userId === userId} onClick={() => setUserId(item.userId)}>
                      {item.name}
                    </button>
                  </th>
                  <td>{item.workDays}</td>
                  <td>{item.lateCount}</td>
                  <td>{item.earlyCount}</td>
                  <td>{formatMinutes(item.overtimeMinutes)}</td>
                  <td>{item.usedDays}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {selected !== undefined && (
        <>
          <h3>{selected.name}</h3>
          <RecordTable
            records={selected.records}
            action={
              canEdit
                ? (record) => (
                    <button type="button" onClick={() => setEditing(record)}>
                      {text('correct')}
                    </button>
                  )
                : undefined
            }
          />
        </>
      )}
      {editing !== null && <CorrectionForm key={editing.id} record={editing} onClose={() => setEditing(null)} />}
    </section>
  )
}

function CorrectionForm({ record, onClose }: { record: AttendanceRecord; onClose: () => void }) {
  const text = useAttendanceText()
  const api = useAttendanceApi()
  const action = useAttendanceAction()
  const [values, setValues] = useState<CorrectionValues>({
    clockIn: record.clockIn.slice(11),
    clockOut: record.clockOut?.slice(11) ?? '',
    note: '',
  })
  const [error, setError] = useState('')
  const set = (key: keyof CorrectionValues, value: string) => setValues((current) => ({ ...current, [key]: value }))

  return (
    <form
      className="emp-panel"
      noValidate
      aria-label={`${record.date} ${text('correct')}`}
      onSubmit={(event) => {
        event.preventDefault()
        const isComplete = values.clockIn !== '' && values.clockOut !== '' && values.note.trim() !== ''
        setError(isComplete ? '' : text('errCorrection'))
        if (isComplete) action.run(() => api.correct(record.id, values))
      }}
    >
      <div className="emp-field-row">
        <strong>{formatDay(record.date)}</strong>
        <label>
          {text('clockInTime')} <input type="time" value={values.clockIn} onChange={(event) => set('clockIn', event.target.value)} />
        </label>
        <label>
          {text('clockOutTime')} <input type="time" value={values.clockOut} onChange={(event) => set('clockOut', event.target.value)} />
        </label>
        <label>
          {text('correctionReason')} <input maxLength={200} value={values.note} onChange={(event) => set('note', event.target.value)} />
        </label>
        <button type="submit" disabled={action.isPending}>
          {text('save')}
        </button>
        <button type="button" onClick={onClose}>
          {text('close')}
        </button>
      </div>
      <p role="alert">{error}</p>
      <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
    </form>
  )
}
