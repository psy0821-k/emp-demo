import { http, HttpResponse } from 'msw'
import { currentUser } from './auth-logic'
import {
  attachFile,
  CONTRACT_STATE_VERSION,
  contractStatus,
  createContractState,
  renewContract,
  saveContract,
  terminateContract,
} from './contract-logic'
import type { Contract, ContractResult, ContractState } from './contract-logic'
import { mdStore } from './md-handler-utils'
import { API_BASE_URL } from './mock-config'
import { errorReply, mockStore, unauthorizedReply } from './mock-handler-utils'

const BASE = `${API_BASE_URL}/contracts`
const STORAGE_KEY = 'emp-mock-contract'

const readJson = (request: Request): Promise<unknown> => request.json().catch(() => undefined)
const today = () => new Date().toLocaleDateString('sv-SE')
const signedIn = async () => currentUser(await mockStore.load(), Date.now()) !== undefined

export function loadContracts(): ContractState {
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<ContractState> | null
    if (raw?.version === CONTRACT_STATE_VERSION && Array.isArray(raw.contracts)) return raw as ContractState
  } catch {
    // 읽지 못하면 빈 상태를 쓴다
  }
  return createContractState()
}

function reply(result: ContractResult) {
  if (!result.ok) return errorReply(result.status, result.message)
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(result.state))
  } catch {
    // 파일이 쌓이면 브라우저 저장 공간이 찰 수 있다
    return errorReply(400, '브라우저 저장 공간이 부족합니다.')
  }
  return new HttpResponse(null, { status: 204 })
}

/** 파일 내용은 내려받을 때만 보낸다 */
const toResponse = ({ attachment, ...contract }: Contract) => ({
  ...contract,
  status: contractStatus({ attachment, ...contract }, today()),
  fileName: attachment?.fileName ?? '',
})

export const contractHandlers = [
  http.get(`${BASE}/options`, async () => {
    if (!(await signedIn())) return unauthorizedReply()
    const partners = mdStore
      .load()
      .partners.filter((row) => row.active)
      .map(({ id, name }) => ({ id, name }))
    return HttpResponse.json({ partners })
  }),
  http.get(BASE, async () => {
    if (!(await signedIn())) return unauthorizedReply()
    // 종료일이 가까운 것부터
    const items = [...loadContracts().contracts].sort((a, b) => a.endDate.localeCompare(b.endDate)).map(toResponse)
    return HttpResponse.json({ items, totalCount: items.length })
  }),
  http.get(`${BASE}/:id`, async ({ params }) => {
    if (!(await signedIn())) return unauthorizedReply()
    const found = loadContracts().contracts.find((row) => row.id === params['id'])
    return found === undefined ? errorReply(404, '계약을 찾을 수 없습니다.') : HttpResponse.json(toResponse(found))
  }),
  http.get(`${BASE}/:id/attachment`, async ({ params }) => {
    if (!(await signedIn())) return unauthorizedReply()
    const attachment = loadContracts().contracts.find((row) => row.id === params['id'])?.attachment
    return attachment ? HttpResponse.json(attachment) : errorReply(404, '파일을 찾을 수 없습니다.')
  }),
  http.post(BASE, async ({ request }) => {
    const body = await readJson(request)
    if (!(await signedIn())) return unauthorizedReply()
    return reply(saveContract(loadContracts(), mdStore.load().partners, null, body))
  }),
  http.put(`${BASE}/:id`, async ({ request, params }) => {
    const body = await readJson(request)
    if (!(await signedIn())) return unauthorizedReply()
    return reply(saveContract(loadContracts(), mdStore.load().partners, String(params['id']), body))
  }),
  http.put(`${BASE}/:id/attachment`, async ({ request, params }) => {
    const body = await readJson(request)
    if (!(await signedIn())) return unauthorizedReply()
    return reply(attachFile(loadContracts(), String(params['id']), body))
  }),
  http.post(`${BASE}/:id/renew`, async ({ request, params }) => {
    const body = await readJson(request)
    if (!(await signedIn())) return unauthorizedReply()
    return reply(renewContract(loadContracts(), String(params['id']), body, today()))
  }),
  http.post(`${BASE}/:id/terminate`, async ({ params }) => {
    if (!(await signedIn())) return unauthorizedReply()
    return reply(terminateContract(loadContracts(), String(params['id']), today()))
  }),
]
