import { useAttendanceText } from '../../locales/attendance-text'
import type { ShiftCode } from '../../types/attendance-types'
import { SHIFT_KEYS } from './shift-keys'

/** 근무 유형을 근무표와 같은 색으로 보인다. 색과 함께 이름을 적는다 */
export function ShiftBadge({ shift }: { shift: ShiftCode }) {
  const text = useAttendanceText()
  return <span className={`emp-shift emp-shift--${shift}`}>{text(SHIFT_KEYS[shift])}</span>
}
