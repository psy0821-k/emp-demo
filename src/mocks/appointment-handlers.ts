import { http, HttpResponse } from 'msw'
import { applyDue, APPOINTMENT_STATE_VERSION, cancelAppointment, createAppointments, createAppointmentState } from './appointment-logic'
import type { AppointmentData, AppointmentResult, AppointmentState } from './appointment-logic'
import { hrStore } from './hr-handler-utils'
import { API_BASE_URL } from './mock-config'
import { errorReply } from './mock-reply'

const BASE = `${API_BASE_URL}/appointments`
const STORAGE_KEY = 'emp-mock-appointment'

const readJson = (request: Request): Promise<unknown> => request.json().catch(() => undefined)

function today(now: Date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

function loadAppointments(): AppointmentState {
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<AppointmentState> | null
    if (raw?.version === APPOINTMENT_STATE_VERSION && Array.isArray(raw.items)) return raw as AppointmentState
  } catch {
    // 읽지 못하면 빈 상태를 쓴다
  }
  return createAppointmentState()
}

function save({ appointments, hr }: AppointmentData): void {
  hrStore.save(hr)
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments))
}

/** 발령일이 된 예정 발령을 직원 정보에 반영하고 최신 데이터를 돌려준다 */
function loadCurrent(): AppointmentData {
  const data = applyDue({ appointments: loadAppointments(), hr: hrStore.load() }, today())
  save(data)
  return data
}

function reply(result: AppointmentResult) {
  if (!result.ok) return errorReply(result.status, result.message)
  save(result.data)
  return new HttpResponse(null, { status: 204 })
}

// 화면을 열 때도 반영한다. 그래야 직원 목록에 바로 보인다
loadCurrent()

export const appointmentHandlers = [
  http.get(`${BASE}/options`, () => {
    const { hr } = loadCurrent()
    const departmentName = (id: string) => hr.departments.find((row) => row.id === id)?.name ?? ''
    return HttpResponse.json({
      employees: hr.employees
        .filter((employee) => employee.status === 'active')
        .map(({ id, name, departmentId, position }) => ({ id, name, departmentName: departmentName(departmentId), position })),
      departments: hr.departments.filter((row) => row.active).map(({ id, name }) => ({ id, name })),
      positions: hr.positions.filter((row) => row.kind === 'rank' && row.active).map(({ id, name }) => ({ id, name })),
    })
  }),
  http.get(BASE, ({ request }) => {
    const employeeId = new URL(request.url).searchParams.get('employeeId') ?? ''
    const items = loadCurrent()
      .appointments.items.filter((item) => employeeId === '' || item.employeeId === employeeId)
      .sort((a, b) => b.date.localeCompare(a.date))
    return HttpResponse.json({ items, totalCount: items.length })
  }),
  http.post(BASE, async ({ request }) => {
    const body = await readJson(request)
    return reply(createAppointments(loadCurrent(), body, today()))
  }),
  http.post(`${BASE}/:id/cancel`, ({ params }) => reply(cancelAppointment(loadCurrent(), String(params['id'])))),
]
