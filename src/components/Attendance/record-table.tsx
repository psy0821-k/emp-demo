import { formatDay } from '../../utils/format-region'
import type { ReactNode } from 'react'
import { formatMinutes } from './attendance-format'
import { useAttendanceText } from '../../locales/attendance-text'
import { StatusBadge } from '../Badge'
import type { AttendanceRecord } from '../../types/attendance-types'
import { ShiftBadge } from './shift-badge'
import { TableHead } from '../TableHead'

const COLUMNS = ['date', 'shift', 'clockInTime', 'clockOutTime', 'worked', 'overtime', 'remark'] as const

interface RecordTableProps {
  records: AttendanceRecord[]
  /** 줄마다 덧붙일 작업 칸 */
  action?: ((record: AttendanceRecord) => ReactNode) | undefined
}

/** 출퇴근 기록 표. 내 근태와 근태 현황이 함께 쓴다 */
export function RecordTable({ records, action }: RecordTableProps) {
  const text = useAttendanceText()
  if (records.length === 0) return <p className="emp-empty">{text('empty')}</p>
  return (
    <div className="emp-table-wrap">
      <table>
        <TableHead columns={COLUMNS} text={text}>
          {action !== undefined && <th scope="col">{text('correct')}</th>}
        </TableHead>
        <tbody>
          {records.map((record) => (
            <tr key={record.id}>
              <td>{formatDay(record.date)}</td>
              <td>
                <ShiftBadge shift={record.shift} />
              </td>
              <td>{record.clockIn.slice(11)}</td>
              <td>{record.clockOut?.slice(11) ?? '-'}</td>
              <td>{record.clockOut === null ? '-' : formatMinutes(record.workedMinutes)}</td>
              <td>{record.overtimeMinutes === 0 ? '-' : formatMinutes(record.overtimeMinutes)}</td>
              <td>
                {record.late && <StatusBadge tone="danger">{text('late')}</StatusBadge>}{' '}
                {record.early && <StatusBadge tone="warn">{text('early')}</StatusBadge>} {record.note}
              </td>
              {action !== undefined && <td>{action(record)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
