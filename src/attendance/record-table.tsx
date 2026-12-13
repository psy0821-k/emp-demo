import type { ReactNode } from 'react'
import { formatMinutes } from './attendance-format'
import { useAttendanceText } from './attendance-text'
import type { AttendanceRecord } from './attendance-types'

const SHIFT_KEYS = { day: 'shiftDay', evening: 'shiftEvening', night: 'shiftNight', off: 'shiftOff' } as const
const COLUMNS = ['date', 'shift', 'clockInTime', 'clockOutTime', 'worked', 'overtime', 'remark'] as const

interface RecordTableProps {
  records: AttendanceRecord[]
  /** 줄마다 덧붙일 작업 칸 */
  action?: ((record: AttendanceRecord) => ReactNode) | undefined
}

/** 출퇴근 기록 표. 내 근태와 근태 현황이 함께 쓴다 */
export function RecordTable({ records, action }: RecordTableProps) {
  const text = useAttendanceText()
  if (records.length === 0) return <p>{text('empty')}</p>
  return (
    <table>
      <thead>
        <tr>
          {COLUMNS.map((key) => (
            <th key={key} scope="col">
              {text(key)}
            </th>
          ))}
          {action !== undefined && <th scope="col">{text('correct')}</th>}
        </tr>
      </thead>
      <tbody>
        {records.map((record) => (
          <tr key={record.id}>
            <td>{record.date}</td>
            <td>{text(SHIFT_KEYS[record.shift])}</td>
            <td>{record.clockIn.slice(11)}</td>
            <td>{record.clockOut?.slice(11) ?? '-'}</td>
            <td>{record.clockOut === null ? '-' : formatMinutes(record.workedMinutes)}</td>
            <td>{record.overtimeMinutes === 0 ? '-' : formatMinutes(record.overtimeMinutes)}</td>
            <td>{[record.late && text('late'), record.early && text('early'), record.note].filter(Boolean).join(', ')}</td>
            {action !== undefined && <td>{action(record)}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
