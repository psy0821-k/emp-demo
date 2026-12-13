import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { currentMonth } from './attendance-format'
import { useAttendanceText } from './attendance-text'
import { RecordTable } from './record-table'
import { ATTENDANCE_KEY, useAttendanceAction, useAttendanceApi } from './use-attendance'

const SHIFT_KEYS = { day: 'shiftDay', evening: 'shiftEvening', night: 'shiftNight', off: 'shiftOff' } as const

/** 내 근태: 출근과 퇴근, 한 달의 기록, 남은 연차. 휴가는 결재의 휴가 양식으로 신청한다 */
export function MyAttendancePage() {
  const text = useAttendanceText()
  const api = useAttendanceApi()
  const [month, setMonth] = useState(currentMonth)
  const mine = useQuery({ queryKey: [...ATTENDANCE_KEY, 'me', month], queryFn: ({ signal }) => api.mine(month, signal), enabled: month !== '' })
  const action = useAttendanceAction()
  const data = mine.data

  return (
    <section aria-labelledby="my-attendance-title">
      <h2 id="my-attendance-title">{text('myTitle')}</h2>
      {mine.isError && <p role="alert">{text('loadFailed')}</p>}
      {data !== undefined && (
        <>
          <p>
            {data.today} · {text(SHIFT_KEYS[data.shift])}
          </p>
          <p>
            <button type="button" disabled={!data.canClockIn || action.isPending} onClick={() => action.run(() => api.clockIn())}>
              {text('clockIn')}
            </button>{' '}
            <button type="button" disabled={!data.canClockOut || action.isPending} onClick={() => action.run(() => api.clockOut())}>
              {text('clockOut')}
            </button>
          </p>
          <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
          <p>
            {text('remainingLeave')} <strong>{data.remainingDays}</strong> / {data.annualDays} ({text('usedLeave')} {data.usedDays})
          </p>
        </>
      )}
      <p>
        <label>
          {text('month')} <input type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
        </label>
      </p>
      {mine.isPending && <p role="status">{text('loading')}</p>}
      {data !== undefined && <RecordTable records={data.records} />}
    </section>
  )
}
