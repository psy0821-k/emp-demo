/** 결재 목 서버의 규칙. 실제 서버가 지켜야 할 규칙과 같다 */

const FORMS = ['general', 'leave', 'expense'] as const
const LEAVE_TYPES = ['annual', 'half', 'sick'] as const
const MAX_APPROVERS = 3
const MAX_AMOUNT = 999_999_999_999
/** 영수증은 이미지나 PDF, 1MB 이하. base64는 원본보다 약 4/3배 길다 */
const RECEIPT_PATTERN = /^data:(image\/(png|jpeg|webp|gif)|application\/pdf);base64,[A-Za-z0-9+/]+=*$/
const MAX_RECEIPT_LENGTH = 1_400_000

/** 지출 항목. 예산을 항목별로 세므로 정해진 목록만 받는다 */
export const EXPENSE_CATEGORIES = ['식비', '교통비', '비품', '접대비', '기타']

/** 저장 형식이 바뀌면 올려서 옛 저장 데이터를 버린다 */
export const APPROVAL_STATE_VERSION = 1

export interface ApprovalPerson {
  id: string
  name: string
}

export interface ApprovalStep {
  approverId: string
  approverName: string
  status: 'waiting' | 'approved' | 'rejected'
  decidedAt: string | null
  reason: string
}

export interface ApprovalLeave {
  type: (typeof LEAVE_TYPES)[number]
  startDate: string
  endDate: string
}

export interface ApprovalExpense {
  usedAt: string
  amount: number
  category: string
  receipt?: { name: string; dataUrl: string }
}

export interface ApprovalDoc {
  id: string
  number: string
  form: (typeof FORMS)[number]
  title: string
  content: string
  leave: ApprovalLeave | null
  expense: ApprovalExpense | null
  requesterId: string
  requesterName: string
  createdAt: string
  status: 'pending' | 'approved' | 'rejected' | 'withdrawn'
  steps: ApprovalStep[]
}

export interface ApprovalState {
  version: typeof APPROVAL_STATE_VERSION
  nextId: number
  docs: ApprovalDoc[]
}

export type ApprovalFailure = { ok: false; status: 400 | 403 | 404 | 409; message: string }
export type ApprovalResult = { ok: true; state: ApprovalState } | ApprovalFailure

const fail = (status: ApprovalFailure['status'], message: string): ApprovalFailure => ({ ok: false, status, message })
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')
const isDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))

export function createApprovalState(): ApprovalState {
  return { version: APPROVAL_STATE_VERSION, nextId: 1, docs: [] }
}

function readLeave(raw: unknown): ApprovalLeave | undefined {
  if (!isRecord(raw)) return undefined
  const type = LEAVE_TYPES.find((value) => value === raw['type'])
  const [startDate, endDate] = [text(raw['startDate']), text(raw['endDate'])]
  if (type === undefined || !isDate(startDate) || !isDate(endDate) || endDate < startDate) return undefined
  if (type === 'half' && startDate !== endDate) return undefined
  return { type, startDate, endDate }
}

function readExpense(raw: unknown): ApprovalExpense | undefined {
  if (!isRecord(raw)) return undefined
  const usedAt = text(raw['usedAt'])
  const category = text(raw['category'])
  const amount = raw['amount']
  if (!isDate(usedAt) || !EXPENSE_CATEGORIES.includes(category)) return undefined
  if (typeof amount !== 'number' || !Number.isInteger(amount) || amount < 1 || amount > MAX_AMOUNT) return undefined
  if (raw['receipt'] === undefined) return { usedAt, amount, category }
  const receipt = readReceipt(raw['receipt'])
  return receipt === undefined ? undefined : { usedAt, amount, category, receipt }
}

function readReceipt(raw: unknown): ApprovalExpense['receipt'] {
  if (!isRecord(raw)) return undefined
  const name = text(raw['name']).slice(0, 100)
  const dataUrl = text(raw['dataUrl'])
  if (name === '' || dataUrl.length > MAX_RECEIPT_LENGTH || !RECEIPT_PATTERN.test(dataUrl)) return undefined
  return { name, dataUrl }
}

/** 결재자 1~3명. 본인과 중복, 없는 사람은 받지 않는다 */
function readSteps(raw: unknown, people: readonly ApprovalPerson[], requesterId: string): ApprovalStep[] | undefined {
  if (!Array.isArray(raw) || raw.length < 1 || raw.length > MAX_APPROVERS || new Set(raw).size !== raw.length) return undefined
  const found = raw.map((id) => people.find((person) => person.id === id && person.id !== requesterId))
  const steps = found.flatMap((person) =>
    person === undefined ? [] : [{ approverId: person.id, approverName: person.name, status: 'waiting' as const, decidedAt: null, reason: '' }],
  )
  return steps.length === raw.length ? steps : undefined
}

export function createApproval(
  state: ApprovalState,
  people: readonly ApprovalPerson[],
  userId: string,
  body: unknown,
  today: string,
): ApprovalResult {
  if (!isRecord(body)) return fail(400, '요청 본문을 읽을 수 없습니다.')
  const requester = people.find((person) => person.id === userId)
  if (requester === undefined) return fail(403, '신청할 수 없는 사용자입니다.')
  const form = FORMS.find((value) => value === body['form'])
  const title = text(body['title'])
  const content = text(body['content'])
  if (form === undefined) return fail(400, '양식을 골라 주세요.')
  if (title === '' || title.length > 100 || content === '' || content.length > 2000) return fail(400, '제목과 내용을 확인해 주세요.')
  const leave = form === 'leave' ? readLeave(body['leave']) : null
  if (leave === undefined) return fail(400, '휴가 종류와 기간을 확인해 주세요.')
  const expense = form === 'expense' ? readExpense(body['expense']) : null
  if (expense === undefined) return fail(400, '사용일, 금액, 항목, 영수증을 확인해 주세요.')
  const steps = readSteps(body['approverIds'], people, userId)
  if (steps === undefined) return fail(400, '본인이 아닌 결재자를 1~3명, 겹치지 않게 골라 주세요.')
  const doc: ApprovalDoc = {
    id: `ap-${state.nextId}`,
    number: `AP-${String(state.nextId).padStart(4, '0')}`,
    form,
    title,
    content,
    leave,
    expense,
    requesterId: requester.id,
    requesterName: requester.name,
    createdAt: today,
    status: 'pending',
    steps,
  }
  return { ok: true, state: { ...state, nextId: state.nextId + 1, docs: [...state.docs, doc] } }
}

/** 지금 결재할 차례인 사람의 단계 번호. 끝난 문서면 -1 */
const currentStep = (doc: ApprovalDoc) => (doc.status === 'pending' ? doc.steps.findIndex((step) => step.status === 'waiting') : -1)

const canDecide = (doc: ApprovalDoc, userId: string) => doc.steps[currentStep(doc)]?.approverId === userId

const isUntouched = (doc: ApprovalDoc) => doc.status === 'pending' && doc.steps.every((step) => step.status === 'waiting')

/** 신청자, 이미 처리한 결재자, 지금 차례인 결재자만 볼 수 있다 */
const canView = (doc: ApprovalDoc, userId: string) =>
  doc.requesterId === userId || canDecide(doc, userId) || doc.steps.some((step) => step.approverId === userId && step.status !== 'waiting')

const toView = (doc: ApprovalDoc, userId: string) => ({
  ...doc,
  canDecide: canDecide(doc, userId),
  canWithdraw: doc.requesterId === userId && isUntouched(doc),
  canCopy: doc.requesterId === userId && (doc.status === 'rejected' || doc.status === 'withdrawn'),
})

export function findApproval(state: ApprovalState, id: string, userId: string) {
  const doc = state.docs.find((candidate) => candidate.id === id)
  return doc !== undefined && canView(doc, userId) ? toView(doc, userId) : undefined
}

/** todo는 내가 결재할 차례인 문서, mine은 내가 올린 문서(최근 것부터) */
export function listApprovals(state: ApprovalState, userId: string, box: 'todo' | 'mine') {
  const items = [...state.docs]
    .reverse()
    .filter((doc) => (box === 'todo' ? canDecide(doc, userId) : doc.requesterId === userId))
    .map((doc) => toView(doc, userId))
  return { items, totalCount: items.length }
}

const replaceDoc = (state: ApprovalState, doc: ApprovalDoc): ApprovalResult => ({
  ok: true,
  state: { ...state, docs: state.docs.map((candidate) => (candidate.id === doc.id ? doc : candidate)) },
})

/** 승인 또는 반려. 반려는 사유가 필요하고 그대로 끝난다 */
export function decideApproval(state: ApprovalState, id: string, userId: string, body: unknown, today: string): ApprovalResult {
  const doc = state.docs.find((candidate) => candidate.id === id)
  if (doc === undefined) return fail(404, '결재 문서를 찾을 수 없습니다.')
  if (doc.status !== 'pending') return fail(409, '이미 끝난 결재입니다.')
  if (!canDecide(doc, userId)) return fail(403, '결재할 차례가 아닙니다.')
  const decision = isRecord(body) ? body['decision'] : undefined
  if (decision !== 'approve' && decision !== 'reject') return fail(400, '승인 또는 반려를 골라 주세요.')
  const reason = isRecord(body) ? text(body['reason']).slice(0, 200) : ''
  if (decision === 'reject' && reason === '') return fail(400, '반려 사유를 입력해 주세요.')
  const index = currentStep(doc)
  const status = decision === 'approve' ? ('approved' as const) : ('rejected' as const)
  const steps = doc.steps.map((step, order) => (order === index ? { ...step, status, reason, decidedAt: today } : step))
  const isLast = index === doc.steps.length - 1
  return replaceDoc(state, { ...doc, steps, status: status === 'rejected' ? 'rejected' : isLast ? 'approved' : 'pending' })
}

/** 첫 승인 전까지만 신청자가 회수한다 */
export function withdrawApproval(state: ApprovalState, id: string, userId: string): ApprovalResult {
  const doc = state.docs.find((candidate) => candidate.id === id)
  if (doc === undefined) return fail(404, '결재 문서를 찾을 수 없습니다.')
  if (doc.requesterId !== userId) return fail(403, '신청자만 회수할 수 있습니다.')
  if (!isUntouched(doc)) return fail(409, '결재가 시작됐거나 끝난 문서는 회수할 수 없습니다.')
  return replaceDoc(state, { ...doc, status: 'withdrawn' })
}
