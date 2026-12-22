import type { AttendanceText, AttendanceTextKey } from './attendance-text-keys'

import ko from './ko/attendance.json'
import en from './en/attendance.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<AttendanceTextKey>(ko, en)

export const attendanceText: AttendanceText = (key) => MESSAGES(key)

/** 근태 화면 문구 */
export function useAttendanceText(): AttendanceText {
  return attendanceText
}
