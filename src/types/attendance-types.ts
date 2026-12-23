import { z } from 'zod'

export const SHIFT_CODES = ['day', 'evening', 'night', 'off'] as const
export const WORK_SHIFTS = ['day', 'evening', 'night'] as const

export type ShiftCode = (typeof SHIFT_CODES)[number]

const shiftCode = z.enum(SHIFT_CODES)
const minutes = z.number().int().nonnegative()

export const recordSchema = z.object({
  id: z.string(),
  date: z.string(),
  shift: shiftCode,
  clockIn: z.string(),
  clockOut: z.string().nullable(),
  workedMinutes: minutes,
  late: z.boolean(),
  early: z.boolean(),
  overtimeMinutes: minutes,
  note: z.string(),
})

export const myAttendanceSchema = z.object({
  today: z.string(),
  shift: shiftCode,
  canClockIn: z.boolean(),
  canClockOut: z.boolean(),
  records: z.array(recordSchema),
  annualDays: z.number(),
  usedDays: z.number(),
  remainingDays: z.number(),
})

export const weekScheduleSchema = z.object({
  dates: z.array(z.string()),
  /** 날짜별 공휴일 이름. 공휴일이 아니면 빈 글자 */
  holidayNames: z.array(z.string()),
  rows: z.array(z.object({ userId: z.string(), name: z.string(), shifts: z.array(shiftCode) })),
})

export const teamSchema = z.object({
  items: z.array(
    z.object({
      userId: z.string(),
      name: z.string(),
      workDays: z.number(),
      lateCount: z.number(),
      earlyCount: z.number(),
      overtimeMinutes: minutes,
      usedDays: z.number(),
      records: z.array(recordSchema),
    }),
  ),
  totalCount: z.number(),
})

const shiftTime = z.object({ start: z.string(), end: z.string() })
const staffCount = z.number().int().nonnegative()

export const settingsSchema = z.object({
  judgeLate: z.boolean(),
  annualDays: z.number().int().nonnegative(),
  shifts: z.object({ day: shiftTime, evening: shiftTime, night: shiftTime }),
  /** 근무조별 최소 인원. 0이면 확인하지 않는다 */
  minimumStaff: z.object({ day: staffCount, evening: staffCount, night: staffCount }),
})

export type AttendanceRecord = z.infer<typeof recordSchema>
export type AttendanceSettings = z.infer<typeof settingsSchema>

/** 기록 정정 폼의 값(`HH:mm`) */
export interface CorrectionValues {
  clockIn: string
  clockOut: string
  note: string
}
