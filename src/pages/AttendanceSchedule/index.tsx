import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { PageHeader } from '../Header'
import { addDays, currentWeekStart } from '../../attendance/attendance-format'
import { useAttendanceText } from '../../attendance/attendance-text'
import { SHIFT_CODES } from '../../attendance/attendance-types'
import { ShiftBadge } from '../../attendance/shift-badge'
import { SHIFT_KEYS } from '../../attendance/shift-keys'
import { useAttendanceAction, useAttendanceApi } from '../../hooks/useAttendance'
import { ATTENDANCE_KEY } from '../../configs/query-keys'

/** 주간 근무표. 직원별, 날짜별 근무 유형. 바꾸면 바로 저장한다. canEdit는 표시용이며 서버가 권한을 검증한다 */
export function SchedulePage({ canEdit }: { canEdit: boolean }) {
  const text = useAttendanceText()
  const api = useAttendanceApi()
  const [weekStart, setWeekStart] = useState(currentWeekStart)
  const week = useQuery({ queryKey: [...ATTENDANCE_KEY, 'schedule', weekStart], queryFn: ({ signal }) => api.schedule(weekStart, signal) })
  const action = useAttendanceAction()

  return (
    <section aria-labelledby="schedule-title">
      <PageHeader titleId="schedule-title" title={text('scheduleTitle')} />
      <div className="emp-toolbar">
        <button type="button" onClick={() => setWeekStart(addDays(weekStart, -7))}>
          {text('prevWeek')}
        </button>
        <strong>
          {weekStart} ~ {addDays(weekStart, 6)}
        </strong>
        <button type="button" onClick={() => setWeekStart(addDays(weekStart, 7))}>
          {text('nextWeek')}
        </button>
        {/* 색 범례 */}
        <span className="emp-row-actions">
          {SHIFT_CODES.map((code) => (
            <ShiftBadge key={code} shift={code} />
          ))}
        </span>
      </div>
      <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
      {week.isPending && <p role="status">{text('loading')}</p>}
      {week.isError && <p role="alert">{text('loadFailed')}</p>}
      {week.data !== undefined && (
        <div className="emp-table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">{text('employee')}</th>
                {week.data.dates.map((date, index) => (
                  <th key={date} scope="col">
                    {date.slice(5)} {week.data.holidayNames[index]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {week.data.rows.map((row) => (
                <tr key={row.userId}>
                  <th scope="row">{row.name}</th>
                  {row.shifts.map((shift, index) => {
                    const date = week.data.dates[index] ?? ''
                    if (!canEdit) {
                      return (
                        <td key={date}>
                          <ShiftBadge shift={shift} />
                        </td>
                      )
                    }
                    return (
                      <td key={date}>
                        <select
                          className={`emp-shift emp-shift--${shift}`}
                          aria-label={`${row.name} ${date}`}
                          value={shift}
                          disabled={action.isPending}
                          onChange={(event) => {
                            const next = SHIFT_CODES.find((code) => code === event.target.value)
                            if (next !== undefined) action.run(() => api.setShift(row.userId, date, next))
                          }}
                        >
                          {SHIFT_CODES.map((code) => (
                            <option key={code} value={code}>
                              {text(SHIFT_KEYS[code])}
                            </option>
                          ))}
                        </select>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
