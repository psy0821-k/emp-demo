import { useAttendanceText } from './attendance-text'
import type { ShiftCode } from './attendance-types'

export const SHIFT_KEYS = { day: 'shiftDay', evening: 'shiftEvening', night: 'shiftNight', off: 'shiftOff' } as const

/** 근무 유형을 근무표와 같은 색으로 보인다. 색과 함께 이름을 적는다 */
export function ShiftBadge({ shift }: { shift: ShiftCode }) {
  const text = useAttendanceText()
  return <span className={`emp-shift emp-shift--${shift}`}>{text(SHIFT_KEYS[shift])}</span>
}
