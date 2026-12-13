/** 교육 목 서버의 규칙. 실제 서버가 지켜야 할 규칙과 같다 */
import type { HrState } from './hr-types'

/** 저장 형식이 바뀌면 올려서 옛 저장 데이터를 버린다 */
export const TRAINING_STATE_VERSION = 1

export type EnrollmentStatus = 'pending' | 'confirmed' | 'rejected' | 'completed'
export type EnrollmentAction = 'approve' | 'reject' | 'complete'

export interface Enrollment {
  id: string
  employeeId: string
  employeeName: string
  status: EnrollmentStatus
}

export interface Course {
  id: string
  title: string
  date: string
  capacity: number
  required: boolean
  approval: 'auto' | 'manager'
  enrollments: Enrollment[]
}

export interface TrainingState {
  version: typeof TRAINING_STATE_VERSION
  nextId: number
  courses: Course[]
}

export type TrainingFailure = { ok: false; status: 400 | 404 | 409; message: string }
export type TrainingResult = { ok: true; state: TrainingState } | TrainingFailure

const fail = (status: TrainingFailure['status'], message: string): TrainingFailure => ({ ok: false, status, message })
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const field = (body: unknown, name: string, max = 100): string => {
  const value = isRecord(body) ? body[name] : undefined
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}
const isDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))

export function createTrainingState(): TrainingState {
  return { version: TRAINING_STATE_VERSION, nextId: 1, courses: [] }
}

/** 자리를 차지한 인원. 수료한 사람도 포함한다 */
export const takenSeats = (course: Course): number =>
  course.enrollments.filter((row) => row.status === 'confirmed' || row.status === 'completed').length

export function addCourse(state: TrainingState, body: unknown): TrainingResult {
  const title = field(body, 'title', 60)
  const date = field(body, 'date', 10)
  const capacity = isRecord(body) ? Number(body['capacity']) : 0
  if (title === '') return fail(400, '과정 이름을 입력해 주세요.')
  if (!isDate(date)) return fail(400, '교육일을 입력해 주세요.')
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 1000) return fail(400, '정원은 1~1000명입니다.')
  const course: Course = {
    id: `course-${state.nextId}`,
    title,
    date,
    capacity,
    required: isRecord(body) && body['required'] === true,
    approval: field(body, 'approval') === 'manager' ? 'manager' : 'auto',
    enrollments: [],
  }
  return { ok: true, state: { ...state, nextId: state.nextId + 1, courses: [...state.courses, course] } }
}

const withCourse = (state: TrainingState, next: Course): TrainingState => ({
  ...state,
  courses: state.courses.map((course) => (course.id === next.id ? next : course)),
})

export function enroll(state: TrainingState, hr: HrState, courseId: string, body: unknown): TrainingResult {
  const course = state.courses.find((row) => row.id === courseId)
  if (course === undefined) return fail(404, '과정을 찾을 수 없습니다.')
  const employee = hr.employees.find((row) => row.id === field(body, 'employeeId', 64) && row.status === 'active')
  if (employee === undefined) return fail(400, '직원을 골라 주세요.')
  if (course.enrollments.some((row) => row.employeeId === employee.id && row.status !== 'rejected')) return fail(409, '이미 신청한 직원입니다.')
  if (takenSeats(course) >= course.capacity) return fail(409, '정원이 찼습니다.')
  const added: Enrollment = {
    id: `enroll-${state.nextId}`,
    employeeId: employee.id,
    employeeName: employee.name,
    status: course.approval === 'auto' ? 'confirmed' : 'pending',
  }
  const next = withCourse(state, { ...course, enrollments: [...course.enrollments, added] })
  return { ok: true, state: { ...next, nextId: state.nextId + 1 } }
}

/** 승인과 반려는 대기 중인 신청에, 수료는 교육일부터 확정한 신청에만 한다 */
export function decideEnrollment(state: TrainingState, courseId: string, enrollmentId: string, action: EnrollmentAction, today: string): TrainingResult {
  const course = state.courses.find((row) => row.id === courseId)
  const enrollment = course?.enrollments.find((row) => row.id === enrollmentId)
  if (course === undefined || enrollment === undefined) return fail(404, '신청을 찾을 수 없습니다.')
  if (action === 'complete') {
    if (enrollment.status !== 'confirmed') return fail(409, '확정한 신청만 수료 처리할 수 있습니다.')
    if (today < course.date) return fail(409, '교육일부터 수료 처리할 수 있습니다.')
  } else if (enrollment.status !== 'pending') {
    return fail(409, '대기 중인 신청이 아닙니다.')
  }
  if (action === 'approve' && takenSeats(course) >= course.capacity) return fail(409, '정원이 찼습니다.')
  const status: Record<EnrollmentAction, EnrollmentStatus> = { approve: 'confirmed', reject: 'rejected', complete: 'completed' }
  const enrollments = course.enrollments.map((row) => (row.id === enrollmentId ? { ...row, status: status[action] } : row))
  return { ok: true, state: withCourse(state, { ...course, enrollments }) }
}

/** 재직 중인 직원 가운데 필수 과정을 수료하지 않은 사람 */
export function listMissing(state: TrainingState, hr: HrState) {
  const required = state.courses.filter((course) => course.required)
  return hr.employees
    .filter((employee) => employee.status === 'active')
    .map((employee) => ({
      employeeId: employee.id,
      employeeName: employee.name,
      courseTitles: required
        .filter((course) => !course.enrollments.some((row) => row.employeeId === employee.id && row.status === 'completed'))
        .map((course) => course.title),
    }))
    .filter((row) => row.courseTitles.length > 0)
}
