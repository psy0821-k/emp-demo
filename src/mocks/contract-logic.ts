/** 계약 목 서버의 규칙. 실제 서버가 지켜야 할 규칙과 같다 */

/** 저장 형식이 바뀌면 올려서 옛 저장 데이터를 버린다 */
export const CONTRACT_STATE_VERSION = 1

const EXPIRING_DAYS = 30
const MAX_AMOUNT = 999_999_999_999
/** data 주소의 최대 길이(약 1MB 파일) */
const MAX_DATA_URL = 1_400_000

export type ContractStatus = 'upcoming' | 'active' | 'expiring' | 'expired' | 'terminated'

export interface Contract {
  id: string
  title: string
  partnerId: string
  partnerName: string
  startDate: string
  endDate: string
  amount: number
  memo: string
  terminatedAt: string
  attachment: { fileName: string; dataUrl: string } | null
  history: { startDate: string; endDate: string; amount: number; renewedAt: string }[]
}

export interface ContractState {
  version: typeof CONTRACT_STATE_VERSION
  nextId: number
  contracts: Contract[]
}

export type ContractFailure = { ok: false; status: 400 | 404 | 409; message: string }
export type ContractResult = { ok: true; state: ContractState } | ContractFailure

const fail = (status: ContractFailure['status'], message: string): ContractFailure => ({ ok: false, status, message })
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const field = (body: unknown, name: string, max = 200): string => {
  const value = isRecord(body) ? body[name] : undefined
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}
const isDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
const readAmount = (body: unknown): number | undefined => {
  const value = isRecord(body) ? body['amount'] : undefined
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= MAX_AMOUNT ? value : undefined
}
const addDays = (date: string, days: number): string => {
  const next = new Date(`${date}T00:00:00Z`)
  next.setUTCDate(next.getUTCDate() + days)
  return next.toISOString().slice(0, 10)
}

export function createContractState(): ContractState {
  return { version: CONTRACT_STATE_VERSION, nextId: 1, contracts: [] }
}

/** 날짜로 계산한 상태. 종료일 30일 전부터 만료 예정이다 */
export function contractStatus(contract: Contract, today: string): ContractStatus {
  if (contract.terminatedAt !== '') return 'terminated'
  if (today < contract.startDate) return 'upcoming'
  if (today > contract.endDate) return 'expired'
  return addDays(today, EXPIRING_DAYS) >= contract.endDate ? 'expiring' : 'active'
}

const withContract = (state: ContractState, next: Contract): ContractState => ({
  ...state,
  contracts: state.contracts.map((contract) => (contract.id === next.id ? next : contract)),
})

/** 바꿀 수 있는(해지하지 않은) 계약 */
function editable(state: ContractState, id: string): Contract | ContractFailure {
  const contract = state.contracts.find((row) => row.id === id)
  if (contract === undefined) return fail(404, '계약을 찾을 수 없습니다.')
  return contract.terminatedAt === '' ? contract : fail(409, '해지한 계약은 바꿀 수 없습니다.')
}

/** id가 null이면 새로 만들고, 아니면 고친다 */
export function saveContract(
  state: ContractState,
  partners: { id: string; name: string; active: boolean }[],
  id: string | null,
  body: unknown,
): ContractResult {
  const current = id === null ? null : editable(state, id)
  if (current !== null && 'ok' in current) return current
  const title = field(body, 'title', 60)
  const partner = partners.find((row) => row.id === field(body, 'partnerId', 64) && (row.active || row.id === current?.partnerId))
  const startDate = field(body, 'startDate', 10)
  const endDate = field(body, 'endDate', 10)
  const amount = readAmount(body)
  if (title === '') return fail(400, '계약명을 입력해 주세요.')
  if (partner === undefined) return fail(400, '거래처를 골라 주세요.')
  if (!isDate(startDate) || !isDate(endDate) || endDate < startDate) return fail(400, '계약 기간을 확인해 주세요.')
  if (amount === undefined) return fail(400, '계약 금액을 확인해 주세요.')
  const values = { title, partnerId: partner.id, partnerName: partner.name, startDate, endDate, amount, memo: field(body, 'memo') }
  if (current !== null) return { ok: true, state: withContract(state, { ...current, ...values }) }
  const added: Contract = { id: `contract-${state.nextId}`, ...values, terminatedAt: '', attachment: null, history: [] }
  return { ok: true, state: { ...state, nextId: state.nextId + 1, contracts: [...state.contracts, added] } }
}

/** 새 기간은 이전 종료일 다음 날부터. 이전 기간은 이력에 남긴다 */
export function renewContract(state: ContractState, id: string, body: unknown, today: string): ContractResult {
  const contract = editable(state, id)
  if ('ok' in contract) return contract
  const endDate = field(body, 'endDate', 10)
  const amount = readAmount(body)
  if (!isDate(endDate) || endDate <= contract.endDate) return fail(400, '새 종료일은 지금 종료일보다 뒤여야 합니다.')
  if (amount === undefined) return fail(400, '계약 금액을 확인해 주세요.')
  const { startDate, endDate: previousEnd, amount: previousAmount } = contract
  return {
    ok: true,
    state: withContract(state, {
      ...contract,
      startDate: addDays(previousEnd, 1),
      endDate,
      amount,
      history: [...contract.history, { startDate, endDate: previousEnd, amount: previousAmount, renewedAt: today }],
    }),
  }
}

export function terminateContract(state: ContractState, id: string, today: string): ContractResult {
  const contract = editable(state, id)
  if ('ok' in contract) return contract
  return { ok: true, state: withContract(state, { ...contract, terminatedAt: today }) }
}

export function attachFile(state: ContractState, id: string, body: unknown): ContractResult {
  const contract = editable(state, id)
  if ('ok' in contract) return contract
  const fileName = field(body, 'fileName', 100)
  const dataUrl = isRecord(body) && typeof body['dataUrl'] === 'string' ? body['dataUrl'] : ''
  if (fileName === '' || !dataUrl.startsWith('data:') || dataUrl.length > MAX_DATA_URL) return fail(400, '파일을 확인해 주세요.')
  return { ok: true, state: withContract(state, { ...contract, attachment: { fileName, dataUrl } }) }
}
