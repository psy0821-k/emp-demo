import { http, HttpResponse } from 'msw'
import { loadPeople } from './approval-store'
import {
  addDays,
  clockIn,
  clockOut,
  correctRecord,
  monthRecords,
  openRecordOf,
  setShift,
  shiftOf,
  updateSettings,
  usedLeaveDays,
} from './attendance-logic'
import { approvedLeaves, loadAttendanceState, replyAttendance } from './attendance-store'
import { ensureHolidays } from './holidays'
import { API_BASE_URL } from './mock-config'
import { errorReply, unauthorizedReply } from './mock-handler-utils'

const BASE = `${API_BASE_URL}/attendance`
const MONTH_PATTERN = /^\d{4}-\d{2}$/
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

const readJson = (request: Request): Promise<unknown> => request.json().catch(() => undefined)
const query = (url: string, name: string) => new URL(url).searchParams.get(name) ?? ''
const pad = (value: number) => String(value).padStart(2, '0')

function nowText(now: Date = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`
}

export const attendanceHandlers = [
  http.get(`${BASE}/me`, async ({ request }) => {
    const { me } = await loadPeople()
    if (me === undefined) return unauthorizedReply()
    const month = query(request.url, 'month')
    if (!MONTH_PATTERN.test(month)) return errorReply(400, '조회할 달을 확인해 주세요.')
    const today = nowText().slice(0, 10)
    await ensureHolidays([month.slice(0, 4), today.slice(0, 4)])
    const state = loadAttendanceState()
    const usedDays = usedLeaveDays(state, approvedLeaves(), me.id, Number(month.slice(0, 4)))
    return HttpResponse.json({
      today,
      shift: shiftOf(state, me.id, today),
      canClockIn: !state.records.some((record) => record.userId === me.id && record.date === today),
      canClockOut: openRecordOf(state, me.id, today) !== undefined,
      records: monthRecords(state, me.id, month),
      annualDays: state.settings.annualDays,
      usedDays,
      remainingDays: state.settings.annualDays - usedDays,
    })
  }),
  http.post(`${BASE}/clock-in`, async () => {
    const { me } = await loadPeople()
    return me === undefined ? unauthorizedReply() : replyAttendance(clockIn(loadAttendanceState(), me.id, nowText()))
  }),
  http.post(`${BASE}/clock-out`, async () => {
    const { me } = await loadPeople()
    return me === undefined ? unauthorizedReply() : replyAttendance(clockOut(loadAttendanceState(), me.id, nowText()))
  }),
  http.get(`${BASE}/schedule`, async ({ request }) => {
    const { me, users } = await loadPeople()
    if (me === undefined) return unauthorizedReply()
    const weekStart = query(request.url, 'weekStart')
    if (!DATE_PATTERN.test(weekStart)) return errorReply(400, '조회할 주를 확인해 주세요.')
    const dates = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index))
    await ensureHolidays(dates.map((date) => date.slice(0, 4)))
    const state = loadAttendanceState()
    const rows = users.map((user) => ({ userId: user.id, name: user.name, shifts: dates.map((date) => shiftOf(state, user.id, date)) }))
    return HttpResponse.json({ dates, holidayNames: dates.map((date) => state.holidays[date] ?? ''), rows })
  }),
  http.put(`${BASE}/schedule`, async ({ request }) => {
    const body = await readJson(request)
    const { me } = await loadPeople()
    return me === undefined ? unauthorizedReply() : replyAttendance(setShift(loadAttendanceState(), body))
  }),
  http.get(`${BASE}/team`, async ({ request }) => {
    const { me, users } = await loadPeople()
    if (me === undefined) return unauthorizedReply()
    const month = query(request.url, 'month')
    if (!MONTH_PATTERN.test(month)) return errorReply(400, '조회할 달을 확인해 주세요.')
    await ensureHolidays([month.slice(0, 4)])
    const state = loadAttendanceState()
    const leaves = approvedLeaves()
    const items = users.map((user) => {
      const records = monthRecords(state, user.id, month)
      return {
        userId: user.id,
        name: user.name,
        workDays: records.length,
        lateCount: records.filter((record) => record.late).length,
        earlyCount: records.filter((record) => record.early).length,
        overtimeMinutes: records.reduce((sum, record) => sum + record.overtimeMinutes, 0),
        usedDays: usedLeaveDays(state, leaves, user.id, Number(month.slice(0, 4))),
        records,
      }
    })
    return HttpResponse.json({ items, totalCount: items.length })
  }),
  http.put(`${BASE}/records/:id`, async ({ params, request }) => {
    const body = await readJson(request)
    const { me } = await loadPeople()
    return me === undefined ? unauthorizedReply() : replyAttendance(correctRecord(loadAttendanceState(), String(params['id']), body))
  }),
  http.get(`${BASE}/settings`, async () => {
    const { me } = await loadPeople()
    return me === undefined ? unauthorizedReply() : HttpResponse.json(loadAttendanceState().settings)
  }),
  http.put(`${BASE}/settings`, async ({ request }) => {
    const body = await readJson(request)
    const { me } = await loadPeople()
    return me === undefined ? unauthorizedReply() : replyAttendance(updateSettings(loadAttendanceState(), body))
  }),
]
