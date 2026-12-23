import { isRecord, isDateValue as isDate } from './mock-values'

/** 근태 목 서버의 규칙. 실제 서버가 지켜야 할 규칙과 같다. 시각은 서버의 지역 시각 글자(`YYYY-MM-DD HH:mm`)다 */

const SHIFT_CODES = ['day', 'evening', 'night', 'off'] as const
const WORK_SHIFTS = ['day', 'evening', 'night'] as const
const OVERTIME_UNIT = 30
const DAY_MS = 86_400_000
const MAX_LEAVE_SPAN_DAYS = 366
const MAX_HALVES_PER_DAY = 2

/** 저장 형식이 바뀌면 올려서 옛 저장 데이터를 버린다 */
export const ATTENDANCE_STATE_VERSION = 2

export type ShiftCode = (typeof SHIFT_CODES)[number]

export interface ShiftTime {
  start: string
  end: string
}

export interface AttendanceSettings {
  /** 지각과 조퇴를 판단할지 */
  judgeLate: boolean
  annualDays: number
  shifts: Record<(typeof WORK_SHIFTS)[number], ShiftTime>
  /** 근무조별 최소 인원. 0이면 확인하지 않는다 */
  minimumStaff: Record<(typeof WORK_SHIFTS)[number], number>
}

export interface AttendanceRecord {
  id: string
  userId: string
  /** 출근한 날짜. 야간 근무는 다음 날 퇴근해도 이 날짜다 */
  date: string
  clockIn: string
  clockOut: string | null
  /** 관리자가 고쳤으면 그 사유 */
  note: string
}

/** 결재가 최종 승인된 휴가 */
export interface LeaveRequest {
  userId: string
  type: 'annual' | 'half' | 'sick'
  startDate: string
  endDate: string
}

export interface AttendanceState {
  version: typeof ATTENDANCE_STATE_VERSION
  nextId: number
  settings: AttendanceSettings
  /** `사용자 id|날짜` → 근무 유형 */
  schedule: Record<string, ShiftCode>
  /** 날짜 → 공휴일 이름. 공개 API에서 받아 채운다 */
  holidays: Record<string, string>
  records: AttendanceRecord[]
}

export type AttendanceFailure = { ok: false; status: 400 | 404 | 409; message: string }
export type AttendanceResult = { ok: true; state: AttendanceState } | AttendanceFailure

const fail = (status: AttendanceFailure['status'], message: string): AttendanceFailure => ({ ok: false, status, message })
const isTime = (value: unknown): value is string => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)

/** 지역 시각 글자를 분 단위 숫자로. 차이만 쓰므로 시간대는 상관없다 */
const toMinutes = (stamp: string) => Date.parse(`${stamp.replace(' ', 'T')}:00Z`) / 60_000
export const addDays = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10)
const isWeekend = (date: string) => [0, 6].includes(new Date(`${date}T00:00:00Z`).getUTCDay())

export function createAttendanceState(): AttendanceState {
  return {
    version: ATTENDANCE_STATE_VERSION,
    nextId: 1,
    settings: {
      judgeLate: false,
      annualDays: 15,
      shifts: { day: { start: '09:00', end: '18:00' }, evening: { start: '13:00', end: '22:00' }, night: { start: '22:00', end: '07:00' } },
      minimumStaff: { day: 0, evening: 0, night: 0 },
    },
    schedule: {},
    holidays: {},
    records: [],
  }
}

/** 근무표에 없는 날은 평일은 주간, 주말과 공휴일은 휴무 */
export function shiftOf(state: AttendanceState, userId: string, date: string): ShiftCode {
  return state.schedule[`${userId}|${date}`] ?? (isWeekend(date) || state.holidays[date] !== undefined ? 'off' : 'day')
}

export function setShift(state: AttendanceState, body: unknown): AttendanceResult {
  if (!isRecord(body) || typeof body['userId'] !== 'string' || !isDate(body['date'])) return fail(400, '직원과 날짜를 확인해 주세요.')
  const shift = SHIFT_CODES.find((code) => code === body['shift'])
  if (shift === undefined) return fail(400, '근무 유형을 확인해 주세요.')
  return { ok: true, state: { ...state, schedule: { ...state.schedule, [`${body['userId']}|${body['date']}`]: shift } } }
}

/** 근무 시간, 지각, 조퇴, 초과 시간(30분 단위 버림). 휴무일에 일하면 전부 초과다 */
export function evaluateRecord(state: AttendanceState, record: AttendanceRecord) {
  const shift = shiftOf(state, record.userId, record.date)
  const arrived = toMinutes(record.clockIn)
  const left = record.clockOut === null ? undefined : toMinutes(record.clockOut)
  const workedMinutes = left === undefined ? 0 : left - arrived
  const floor = (minutes: number) => Math.floor(Math.max(minutes, 0) / OVERTIME_UNIT) * OVERTIME_UNIT
  if (shift === 'off') return { ...record, shift, workedMinutes, late: false, early: false, overtimeMinutes: floor(workedMinutes) }
  const time = state.settings.shifts[shift]
  const start = toMinutes(`${record.date} ${time.start}`)
  const endDate = time.end <= time.start ? addDays(record.date, 1) : record.date
  const end = toMinutes(`${endDate} ${time.end}`)
  const { judgeLate } = state.settings
  return {
    ...record,
    shift,
    workedMinutes,
    late: judgeLate && arrived > start,
    early: judgeLate && left !== undefined && left < end,
    // 근무 종료 뒤에 출근했으면 출근한 때부터 센다
    overtimeMinutes: left === undefined ? 0 : floor(left - Math.max(end, arrived)),
  }
}

/** 아직 퇴근하지 않은 기록. 어제 출근한 야간 근무까지만 퇴근할 수 있다 */
export function openRecordOf(state: AttendanceState, userId: string, today: string): AttendanceRecord | undefined {
  const yesterday = addDays(today, -1)
  return state.records.find((record) => record.userId === userId && record.clockOut === null && record.date >= yesterday)
}

export function clockIn(state: AttendanceState, userId: string, now: string): AttendanceResult {
  const date = now.slice(0, 10)
  if (state.records.some((record) => record.userId === userId && record.date === date)) return fail(409, '오늘은 이미 출근했습니다.')
  const record: AttendanceRecord = { id: `at-${state.nextId}`, userId, date, clockIn: now, clockOut: null, note: '' }
  return { ok: true, state: { ...state, nextId: state.nextId + 1, records: [...state.records, record] } }
}

const replaceRecord = (state: AttendanceState, next: AttendanceRecord): AttendanceResult => ({
  ok: true,
  state: { ...state, records: state.records.map((record) => (record.id === next.id ? next : record)) },
})

export function clockOut(state: AttendanceState, userId: string, now: string): AttendanceResult {
  const open = openRecordOf(state, userId, now.slice(0, 10))
  if (open === undefined) return fail(409, '퇴근할 출근 기록이 없습니다.')
  return replaceRecord(state, { ...open, clockOut: now })
}

/** 관리자의 기록 정정. 퇴근 시각이 출근보다 이르면 다음 날로 본다 */
export function correctRecord(state: AttendanceState, id: string, body: unknown): AttendanceResult {
  const record = state.records.find((candidate) => candidate.id === id)
  if (record === undefined) return fail(404, '기록을 찾을 수 없습니다.')
  if (!isRecord(body) || !isTime(body['clockIn']) || !isTime(body['clockOut'])) return fail(400, '출근과 퇴근 시각을 확인해 주세요.')
  const note = typeof body['note'] === 'string' ? body['note'].trim().slice(0, 200) : ''
  if (note === '') return fail(400, '고치는 사유를 입력해 주세요.')
  const outDate = body['clockOut'] <= body['clockIn'] ? addDays(record.date, 1) : record.date
  return replaceRecord(state, { ...record, clockIn: `${record.date} ${body['clockIn']}`, clockOut: `${outDate} ${body['clockOut']}`, note })
}

function readShiftTime(raw: unknown): ShiftTime | undefined {
  if (!isRecord(raw) || !isTime(raw['start']) || !isTime(raw['end']) || raw['start'] === raw['end']) return undefined
  return { start: raw['start'], end: raw['end'] }
}

/** 보내지 않으면 지금 값을 그대로 둔다 */
function readMinimumStaff(raw: unknown, current: AttendanceSettings['minimumStaff']): AttendanceSettings['minimumStaff'] | undefined {
  if (raw === undefined) return current
  if (!isRecord(raw)) return undefined
  const [day, evening, night] = WORK_SHIFTS.map((code) => {
    const value = raw[code]
    return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 100 ? value : undefined
  })
  return day === undefined || evening === undefined || night === undefined ? undefined : { day, evening, night }
}

export function updateSettings(state: AttendanceState, body: unknown): AttendanceResult {
  if (!isRecord(body) || typeof body['judgeLate'] !== 'boolean') return fail(400, '설정을 확인해 주세요.')
  const annualDays = body['annualDays']
  if (typeof annualDays !== 'number' || !Number.isInteger(annualDays) || annualDays < 0 || annualDays > 365) {
    return fail(400, '연차 일수를 확인해 주세요.')
  }
  const shifts = isRecord(body['shifts']) ? body['shifts'] : {}
  const [day, evening, night] = WORK_SHIFTS.map((code) => readShiftTime(shifts[code]))
  if (day === undefined || evening === undefined || night === undefined) return fail(400, '근무 시간을 확인해 주세요.')
  const minimumStaff = readMinimumStaff(body['minimumStaff'], state.settings.minimumStaff)
  if (minimumStaff === undefined) return fail(400, '최소 인원을 확인해 주세요.')
  const settings = { judgeLate: body['judgeLate'], annualDays, shifts: { day, evening, night }, minimumStaff }
  return { ok: true, state: { ...state, settings } }
}

/** 한 해에 쓴 연차. 연차는 휴무일을 뺀 일수, 반차는 0.5일, 병가는 빼지 않는다 */
export function usedLeaveDays(state: AttendanceState, requests: readonly LeaveRequest[], userId: string, year: number): number {
  return requests
    .filter((request) => request.userId === userId && request.type !== 'sick')
    .reduce((total, request) => {
      const dates: string[] = []
      for (let date = request.startDate; date <= request.endDate && dates.length < MAX_LEAVE_SPAN_DAYS; date = addDays(date, 1))
        dates.push(date)
      const workDays = dates.filter((date) => date.startsWith(`${year}-`) && shiftOf(state, userId, date) !== 'off').length
      return total + (request.type === 'half' ? workDays * 0.5 : workDays)
    }, 0)
}

/** 승인됐거나 결재를 기다리는 휴가(`booked`)와 날짜가 겹치는지. 같은 날 반차는 두 번까지 된다 */
export function isLeaveOverlapped(booked: readonly LeaveRequest[], added: LeaveRequest): boolean {
  const clashes = booked.filter(
    (request) => request.userId === added.userId && request.startDate <= added.endDate && request.endDate >= added.startDate,
  )
  const isHalfOnly = added.type === 'half' && clashes.every((request) => request.type === 'half')
  return isHalfOnly ? clashes.length >= MAX_HALVES_PER_DAY : clashes.length > 0
}

/**
 * 새 휴가를 포함한 신청(승인, 결재 대기)이 연차 일수를 넘는지. 병가는 세지 않는다.
 * `requests`에는 `added`도 들어 있어야 한다
 */
export function isLeaveOverdrawn(state: AttendanceState, requests: readonly LeaveRequest[], added: LeaveRequest): boolean {
  if (added.type === 'sick') return false
  const years = [Number(added.startDate.slice(0, 4)), Number(added.endDate.slice(0, 4))]
  return years.some((year) => usedLeaveDays(state, requests, added.userId, year) > state.settings.annualDays)
}

/** 한 사람의 한 달(`YYYY-MM`) 기록(최근 날짜부터) */
export function monthRecords(state: AttendanceState, userId: string, month: string) {
  return state.records
    .filter((record) => record.userId === userId && record.date.startsWith(`${month}-`))
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((record) => evaluateRecord(state, record))
}
