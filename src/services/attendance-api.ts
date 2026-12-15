import type { HttpClient } from '../api/types'
import { ATTENDANCE_PATH } from '../attendance/attendance-config'
import type { AttendanceConnection } from '../contexts/AttendanceContext'
import { myAttendanceSchema, settingsSchema, teamSchema, weekScheduleSchema } from '../attendance/attendance-types'
import type { AttendanceSettings, CorrectionValues, ShiftCode } from '../attendance/attendance-types'
import { isSafeId } from '../api/safe-id'

/** 근태. 시각은 서버가 정하고, 응답은 검증해 모양이 다르면 실패한다 */
export function createAttendanceApi(client: HttpClient, connection: Pick<AttendanceConnection, 'basePath'> = {}) {
  const root = (connection.basePath ?? ATTENDANCE_PATH).replace(/\/+$/, '')
  return {
    async mine(month: string, signal?: AbortSignal) {
      return myAttendanceSchema.parse(await client.get(`${root}/me`, { query: { month }, signal }))
    },
    async clockIn() {
      await client.post(`${root}/clock-in`)
    },
    async clockOut() {
      await client.post(`${root}/clock-out`)
    },
    async schedule(weekStart: string, signal?: AbortSignal) {
      return weekScheduleSchema.parse(await client.get(`${root}/schedule`, { query: { weekStart }, signal }))
    },
    async setShift(userId: string, date: string, shift: ShiftCode) {
      await client.put(`${root}/schedule`, { userId, date, shift })
    },
    async team(month: string, signal?: AbortSignal) {
      return teamSchema.parse(await client.get(`${root}/team`, { query: { month }, signal }))
    },
    async correct(recordId: string, values: CorrectionValues) {
      if (!isSafeId(recordId)) throw new Error('id 형식이 올바르지 않습니다.')
      await client.put(`${root}/records/${encodeURIComponent(recordId)}`, { ...values, note: values.note.trim() })
    },
    async settings(signal?: AbortSignal) {
      return settingsSchema.parse(await client.get(`${root}/settings`, { signal }))
    },
    async saveSettings(settings: AttendanceSettings) {
      await client.put(`${root}/settings`, { ...settings })
    },
  }
}
