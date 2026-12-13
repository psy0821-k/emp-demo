/** 인사 발령 목 서버의 규칙. 실제 서버가 지켜야 할 규칙과 같다 */
import type { HrEmployee, HrState } from './hr-types'

const MAX_EMPLOYEES = 100

/** 저장 형식이 바뀌면 올려서 옛 저장 데이터를 버린다 */
export const APPOINTMENT_STATE_VERSION = 1

export interface Placement {
  departmentName: string
  position: string
}

export interface Appointment {
  id: string
  employeeId: string
  employeeName: string
  date: string
  /** 바꾸지 않으면 빈 글자 */
  departmentId: string
  positionId: string
  reason: string
  status: 'scheduled' | 'applied'
  before: Placement
  after: Placement
}

export interface AppointmentState {
  version: typeof APPOINTMENT_STATE_VERSION
  nextId: number
  items: Appointment[]
}

/** 발령은 직원 정보를 함께 바꾼다 */
export interface AppointmentData {
  appointments: AppointmentState
  hr: HrState
}

export type AppointmentFailure = { ok: false; status: 400 | 404 | 409; message: string }
export type AppointmentResult = { ok: true; data: AppointmentData } | AppointmentFailure

const fail = (status: AppointmentFailure['status'], message: string): AppointmentFailure => ({ ok: false, status, message })
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')
const isDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))

export function createAppointmentState(): AppointmentState {
  return { version: APPOINTMENT_STATE_VERSION, nextId: 1, items: [] }
}

const placementOf = (hr: HrState, employee: HrEmployee): Placement => ({
  departmentName: hr.departments.find((row) => row.id === employee.departmentId)?.name ?? '',
  position: employee.position,
})

/** 발령 내용을 직원에게 적용한 모습. 바꾸지 않는 항목은 그대로다 */
function moved(hr: HrState, employee: HrEmployee, change: Pick<Appointment, 'departmentId' | 'positionId'>): HrEmployee {
  const rank = hr.positions.find((row) => row.id === change.positionId)
  return {
    ...employee,
    departmentId: change.departmentId || employee.departmentId,
    ...(rank === undefined ? {} : { position: rank.name, positionId: rank.id }),
  }
}

/** 발령일이 된 예정 발령을 날짜 순서로 반영한다. 그사이 퇴사한 직원의 예정 발령은 지운다 */
export function applyDue(data: AppointmentData, today: string): AppointmentData {
  const due = data.appointments.items
    .filter((item) => item.status === 'scheduled' && item.date <= today)
    .sort((a, b) => a.date.localeCompare(b.date))
  return due.reduce<AppointmentData>(({ appointments, hr }, item) => {
    const employee = hr.employees.find((row) => row.id === item.employeeId && row.status === 'active')
    if (employee === undefined) return { hr, appointments: { ...appointments, items: appointments.items.filter((row) => row.id !== item.id) } }
    const next = moved(hr, employee, item)
    const applied: Appointment = { ...item, status: 'applied', before: placementOf(hr, employee), after: placementOf(hr, next) }
    return {
      hr: { ...hr, employees: hr.employees.map((row) => (row.id === next.id ? next : row)) },
      appointments: { ...appointments, items: appointments.items.map((row) => (row.id === item.id ? applied : row)) },
    }
  }, data)
}

/** 고른 직원들에게 같은 내용의 발령을 등록한다. 한 명이라도 안 되면 모두 등록하지 않는다 */
export function createAppointments(data: AppointmentData, body: unknown, today: string): AppointmentResult {
  if (!isRecord(body) || !Array.isArray(body['employeeIds'])) return fail(400, '요청 본문을 읽을 수 없습니다.')
  const { appointments, hr } = data
  const ids = [...new Set(body['employeeIds'])]
  const employees = hr.employees.filter((employee) => employee.status === 'active' && ids.includes(employee.id))
  if (ids.length === 0 || ids.length > MAX_EMPLOYEES || employees.length !== ids.length) return fail(400, '재직 중인 직원을 골라 주세요.')
  const date = text(body['date'])
  if (!isDate(date)) return fail(400, '발령일을 확인해 주세요.')
  const departmentId = text(body['departmentId'])
  const positionId = text(body['positionId'])
  if (departmentId === '' && positionId === '') return fail(400, '새 부서나 새 직급을 골라 주세요.')
  if (departmentId !== '' && !hr.departments.some((row) => row.id === departmentId && row.active)) return fail(400, '사용 중인 부서를 골라 주세요.')
  if (positionId !== '' && !hr.positions.some((row) => row.id === positionId && row.kind === 'rank' && row.active)) {
    return fail(400, '사용 중인 직급을 골라 주세요.')
  }
  const later = employees.find((employee) => appointments.items.some((item) => item.employeeId === employee.id && item.date > date))
  if (later !== undefined) return fail(409, `${later.name}님에게는 이보다 늦은 날짜의 발령이 있습니다.`)
  const reason = text(body['reason']).slice(0, 200)
  const added: Appointment[] = employees.map((employee, index) => ({
    id: `apt-${appointments.nextId + index}`,
    employeeId: employee.id,
    employeeName: employee.name,
    date,
    departmentId,
    positionId,
    reason,
    status: 'scheduled',
    before: placementOf(hr, employee),
    after: placementOf(hr, moved(hr, employee, { departmentId, positionId })),
  }))
  const next = { ...appointments, nextId: appointments.nextId + added.length, items: [...appointments.items, ...added] }
  return { ok: true, data: applyDue({ hr, appointments: next }, today) }
}

/** 예정인 발령만 취소한다. 반영된 발령은 새 발령으로 되돌린다 */
export function cancelAppointment(data: AppointmentData, id: string): AppointmentResult {
  const item = data.appointments.items.find((row) => row.id === id)
  if (item === undefined) return fail(404, '발령을 찾을 수 없습니다.')
  if (item.status !== 'scheduled') return fail(409, '이미 반영된 발령은 취소할 수 없습니다.')
  const items = data.appointments.items.filter((row) => row.id !== id)
  return { ok: true, data: { ...data, appointments: { ...data.appointments, items } } }
}
