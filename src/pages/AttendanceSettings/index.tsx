import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { PageHeader } from '../Header'
import { useAttendanceText } from '../../locales/attendance-text'
import { ShiftBadge } from '../../components/Attendance'
import { WORK_SHIFTS } from '../../types/attendance-types'
import type { AttendanceSettings } from '../../types/attendance-types'
import { useAttendanceAction, useAttendanceApi } from '../../hooks/useAttendance'
import { ATTENDANCE_KEY } from '../../configs/query-keys'

/** 근태 설정: 지각·조퇴 판단, 연차 일수, 근무 유형별 시간. canEdit는 표시용이며 서버가 권한을 검증한다 */
export function AttendanceSettingsPage({ canEdit }: { canEdit: boolean }) {
  const text = useAttendanceText()
  const api = useAttendanceApi()
  const settings = useQuery({ queryKey: [...ATTENDANCE_KEY, 'settings'], queryFn: ({ signal }) => api.settings(signal) })

  return (
    <section aria-labelledby="attendance-settings-title">
      <PageHeader titleId="attendance-settings-title" title={text('settingsTitle')} />
      {settings.isPending && <p role="status">{text('loading')}</p>}
      {settings.isError && <p role="alert">{text('loadFailed')}</p>}
      {settings.data !== undefined && <SettingsForm initial={settings.data} canEdit={canEdit} />}
    </section>
  )
}

function SettingsForm({ initial, canEdit }: { initial: AttendanceSettings; canEdit: boolean }) {
  const text = useAttendanceText()
  const api = useAttendanceApi()
  const action = useAttendanceAction()
  const [values, setValues] = useState(initial)
  const setTime = (code: (typeof WORK_SHIFTS)[number], key: 'start' | 'end', value: string) =>
    setValues((current) => ({ ...current, shifts: { ...current.shifts, [code]: { ...current.shifts[code], [key]: value } } }))

  const setMinimum = (code: (typeof WORK_SHIFTS)[number], value: number) =>
    setValues((current) => ({ ...current, minimumStaff: { ...current.minimumStaff, [code]: value } }))

  return (
    <form
      className="emp-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        action.run(() => api.saveSettings(values))
      }}
    >
      <fieldset disabled={!canEdit}>
        <p>
          <label>
            <input
              type="checkbox"
              checked={values.judgeLate}
              onChange={(event) => setValues((current) => ({ ...current, judgeLate: event.target.checked }))}
            />{' '}
            {text('judgeLate')}
          </label>
        </p>
        <p>
          <label>
            {text('annualDays')}{' '}
            <input
              type="number"
              min={0}
              max={365}
              value={values.annualDays}
              onChange={(event) => setValues((current) => ({ ...current, annualDays: Math.trunc(Number(event.target.value)) }))}
            />
          </label>
        </p>
        {WORK_SHIFTS.map((code) => (
          <div key={code} className="emp-field-row">
            <ShiftBadge shift={code} />
            <label>
              {text('shiftStart')}{' '}
              <input type="time" value={values.shifts[code].start} onChange={(event) => setTime(code, 'start', event.target.value)} />
            </label>
            <label>
              {text('shiftEnd')}{' '}
              <input type="time" value={values.shifts[code].end} onChange={(event) => setTime(code, 'end', event.target.value)} />
            </label>
            <label>
              {text('minimumStaff')}{' '}
              <input
                type="number"
                min={0}
                max={100}
                value={values.minimumStaff[code]}
                onChange={(event) => setMinimum(code, Math.trunc(Number(event.target.value)))}
              />
            </label>
          </div>
        ))}
        <p className="emp-summary">{text('minimumStaffHint')}</p>
        {canEdit && (
          <button type="submit" disabled={action.isPending}>
            {text('save')}
          </button>
        )}
      </fieldset>
      <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
    </form>
  )
}
