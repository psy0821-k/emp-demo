import { http, HttpResponse } from 'msw'
import { CERTIFICATE_STATE_VERSION, createCertificateState, issueCertificate } from './certificate-logic'
import type { CertificateState } from './certificate-logic'
import { hrStore } from './hr-handler-utils'
import { API_BASE_URL } from './mock-config'
import { errorReply } from './mock-reply'

const BASE = `${API_BASE_URL}/certificates`
const STORAGE_KEY = 'emp-mock-certificate'

function today(now: Date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

function loadCertificates(): CertificateState {
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<CertificateState> | null
    if (raw?.version === CERTIFICATE_STATE_VERSION && Array.isArray(raw.items)) return raw as CertificateState
  } catch {
    // 읽지 못하면 빈 상태를 쓴다
  }
  return createCertificateState()
}

export const certificateHandlers = [
  http.get(`${BASE}/employees`, () =>
    HttpResponse.json(hrStore.load().employees.map(({ id, name, status }) => ({ id, name, isActive: status === 'active' }))),
  ),
  http.get(BASE, () => {
    const items = [...loadCertificates().items].reverse()
    return HttpResponse.json({ items, totalCount: items.length })
  }),
  http.post(BASE, async ({ request }) => {
    const body: unknown = await request.json().catch(() => undefined)
    const result = issueCertificate(loadCertificates(), hrStore.load(), body, today())
    if (!result.ok) return errorReply(result.status, result.message)
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(result.state))
    return HttpResponse.json(result.issued, { status: 201 })
  }),
]
