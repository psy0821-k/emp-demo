import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { PageHeader } from '../Header'
import { currentMonth } from '../../attendance/attendance-format'
import { useAttendanceText } from '../../attendance/attendance-text'
import { RecordTable } from '../../attendance/record-table'
import { ShiftBadge } from '../../attendance/shift-badge'
import { useAttendanceAction, useAttendanceApi } from '../../hooks/useAttendance'
import { ATTENDANCE_KEY } from '../../configs/query-keys'

/** 내 근태: 출근과 퇴근, 한 달의 기록, 남은 연차. 휴가는 결재의 휴가 양식으로 신청한다 */
export function MyAttendancePage() {
  const text = useAttendanceText()
  const api = useAttendanceApi()
  const [month, setMonth] = useState(currentMonth)
  const mine = useQuery({
    queryKey: [...ATTENDANCE_KEY, 'me', month],
    queryFn: ({ signal }) => api.mine(month, signal),
    enabled: month !== '',
  })
  const action = useAttendanceAction()
  const data = mine.data

  return (
    <section aria-labelledby="my-attendance-title">
      <PageHeader titleId="my-attendance-title" title={text('myTitle')} />
      {mine.isError && <p role="alert">{text('loadFailed')}</p>}
      {data !== undefined && (
        <>
          <div className="emp-panel emp-today">
            <p>
              <span className="emp-today-date">{data.today}</span> <ShiftBadge shift={data.shift} />
            </p>
            <p>
              {text('remainingLeave')} <strong>{data.remainingDays}</strong> / {data.annualDays} ({text('usedLeave')} {data.usedDays})
            </p>
            <div className="emp-actions">
              <button
                type="button"
                className="emp-button--primary"
                disabled={!data.canClockIn || action.isPending}
                onClick={() => action.run(() => api.clockIn())}
              >
                {text('clockIn')}
              </button>
              <button
                type="button"
                className="emp-button--primary"
                disabled={!data.canClockOut || action.isPending}
                onClick={() => action.run(() => api.clockOut())}
              >
                {text('clockOut')}
              </button>
            </div>
          </div>
          <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
        </>
      )}
      <div className="emp-toolbar">
        <label>
          {text('month')} <input type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
        </label>
      </div>
      {mine.isPending && <p role="status">{text('loading')}</p>}
      {data !== undefined && <RecordTable records={data.records} />}
    </section>
  )
}
