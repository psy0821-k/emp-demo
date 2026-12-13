import { http, HttpResponse } from 'msw'
import { currentUser } from './auth-logic'
import { hrStore } from './hr-handler-utils'
import { API_BASE_URL } from './mock-config'
import { errorReply, mockStore, unauthorizedReply } from './mock-handler-utils'
import { addCourse, createTrainingState, decideEnrollment, enroll, listMissing, takenSeats, TRAINING_STATE_VERSION } from './training-logic'
import type { EnrollmentAction, TrainingResult, TrainingState } from './training-logic'

const BASE = `${API_BASE_URL}/trainings`
const STORAGE_KEY = 'emp-mock-training'
const ACTIONS: EnrollmentAction[] = ['approve', 'reject', 'complete']

const readJson = (request: Request): Promise<unknown> => request.json().catch(() => undefined)
const today = () => new Date().toLocaleDateString('sv-SE')
const signedIn = async () => currentUser(await mockStore.load(), Date.now()) !== undefined

export function loadTraining(): TrainingState {
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<TrainingState> | null
    if (raw?.version === TRAINING_STATE_VERSION && Array.isArray(raw.courses)) return raw as TrainingState
  } catch {
    // 읽지 못하면 빈 상태를 쓴다
  }
  return createTrainingState()
}

function reply(result: TrainingResult) {
  if (!result.ok) return errorReply(result.status, result.message)
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(result.state))
  return new HttpResponse(null, { status: 204 })
}

export const trainingHandlers = [
  http.get(`${BASE}/options`, async () => {
    if (!(await signedIn())) return unauthorizedReply()
    const employees = hrStore
      .load()
      .employees.filter((row) => row.status === 'active')
      .map(({ id, name }) => ({ id, name }))
    return HttpResponse.json({ employees })
  }),
  http.get(`${BASE}/missing`, async () => {
    if (!(await signedIn())) return unauthorizedReply()
    const items = listMissing(loadTraining(), hrStore.load())
    return HttpResponse.json({ items, totalCount: items.length })
  }),
  http.get(BASE, async () => {
    if (!(await signedIn())) return unauthorizedReply()
    const items = [...loadTraining().courses]
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((course) => ({ ...course, takenSeats: takenSeats(course) }))
    return HttpResponse.json({ items, totalCount: items.length })
  }),
  http.post(BASE, async ({ request }) => {
    const body = await readJson(request)
    if (!(await signedIn())) return unauthorizedReply()
    return reply(addCourse(loadTraining(), body))
  }),
  http.post(`${BASE}/:id/enrollments`, async ({ request, params }) => {
    const body = await readJson(request)
    if (!(await signedIn())) return unauthorizedReply()
    return reply(enroll(loadTraining(), hrStore.load(), String(params['id']), body))
  }),
  http.post(`${BASE}/:id/enrollments/:enrollmentId/:action`, async ({ params }) => {
    if (!(await signedIn())) return unauthorizedReply()
    const action = ACTIONS.find((candidate) => candidate === params['action'])
    if (action === undefined) return errorReply(404, '알 수 없는 요청입니다.')
    return reply(decideEnrollment(loadTraining(), String(params['id']), String(params['enrollmentId']), action, today()))
  }),
]
