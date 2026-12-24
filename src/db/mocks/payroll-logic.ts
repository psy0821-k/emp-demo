import { isRecord } from './mock-values'
import { MEAL_EXEMPT_LIMIT, healthPremium, incomeTax as tableIncomeTax, pensionBase } from './statutory-rules'

/** 급여 목 서버의 규칙. 실제 서버가 지켜야 할 규칙과 같다. 금액은 원 단위 정수다 */

/** 월 소정 근로 시간과 초과 근무 가산율 */
const MONTHLY_HOURS = 209
const OVERTIME_RATE = 1.5
const MAX_AMOUNT = 999_999_999
const MAX_HOURS = 300
/** 연봉 상한(원) */
const MAX_ANNUAL = 9_999_999_999
const MONTHS = 12
const MAX_DEPENDENTS = 20
const DEDUCTION_KEYS = ['pension', 'health', 'care', 'employment', 'incomeTax', 'localTax'] as const
/** companyEmployment와 accident(산재보험)는 회사만 내는 요율이다. 소득세는 간이세액표로 계산해 요율이 없다 */
const RATE_KEYS = ['pension', 'health', 'care', 'employment', 'localTax', 'companyEmployment', 'accident'] as const

/** 저장 형식이 바뀌면 올려서 옛 저장 데이터를 버린다 */
export const PAYROLL_STATE_VERSION = 5

export type DeductionKey = (typeof DEDUCTION_KEYS)[number]
/** 요율(%). care는 건강보험료의, localTax는 소득세의 비율이다 */
export type Rates = Record<(typeof RATE_KEYS)[number], number>
export type Deductions = Record<DeductionKey, number>
/** 회사가 부담하는 4대 보험 */
export type CompanyShare = Record<'pension' | 'health' | 'care' | 'employment' | 'accident', number>

export interface PayPerson {
  id: string
  name: string
  /** 계정에 연결한 직원의 소속, 직급, 입사일 */
  profile?: Pick<PayLine, 'department' | 'position' | 'joinedAt'>
}

export interface Wage {
  /** standard는 기본급, inclusive(포괄임금제)는 초과 수당이 포함된 월 총액 */
  type: 'standard' | 'inclusive'
  /** 직원과 계약한 연봉(원). 월 금액은 여기서 12로 나눠 정한다 */
  annualSalary: number
  /** 월 금액(연봉 ÷ 12, 원 아래 버림). standard는 기본급, inclusive는 월 총액이다 */
  amount: number
  /** 포괄임금제에 포함된 월 초과 근무 시간 */
  includedHours: number
  allowance: number
  /** 식대. 한도까지 비과세다 */
  mealAllowance: number
  /** 본인을 포함한 공제대상가족 수 */
  dependents: number
  /** 8세 이상 20세 이하 자녀 수 */
  children: number
}

/** 담당자가 고친 값. 없는 값은 자동으로 계산한다 */
export interface LineEdit {
  overtimeHours: number | null
  deductions: Partial<Deductions>
}

export interface PayLine {
  userId: string
  name: string
  wageType: Wage['type']
  annualSalary: number
  /** 명세서 윗부분에 보이는 소속, 직급, 입사일, 지급일. 계정에 직원이 연결되어 있지 않으면 예시 값이다 */
  department: string
  position: string
  joinedAt: string
  payDate: string
  base: number
  fixedOvertimePay: number
  overtimeHours: number
  overtimePay: number
  allowance: number
  mealAllowance: number
  gross: number
  deductions: Deductions
  totalDeduction: number
  /** 직원이 실제로 받는 금액 */
  net: number
  company: CompanyShare
  companyTotal: number
  edit: LineEdit
}

export interface PayrollState {
  version: typeof PAYROLL_STATE_VERSION
  rates: Rates
  wages: Record<string, Wage>
  /** `월|사용자 id` → 고친 값 */
  edits: Record<string, LineEdit>
  /** 마감한 달의 확정 금액 */
  closed: Record<string, PayLine[]>
  /** 시험용 연봉과 지난 급여를 한 번 넣었는지 */
  isSeeded: boolean
}

export type PayrollFailure = { ok: false; status: 400 | 404 | 409; message: string }
export type PayrollResult = { ok: true; state: PayrollState } | PayrollFailure

/** 근태에서 계산한 초과 시간. 근태가 없으면 0 */
export type OvertimeOf = (userId: string, month: string) => number

const fail = (status: PayrollFailure['status'], message: string): PayrollFailure => ({ ok: false, status, message })
const isAmount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= MAX_AMOUNT
const isHours = (value: unknown): value is number => typeof value === 'number' && value >= 0 && value <= MAX_HOURS
const isAnnual = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= MAX_ANNUAL
/** 연봉에서 월 금액(원 아래 버림) */
export const monthlyOf = (annualSalary: number) => Math.floor(annualSalary / MONTHS)
/** 원 아래를 버린다. 소수 계산의 오차로 1원이 줄지 않게 아주 작은 값을 더한다 */
const won = (value: number) => Math.floor(value + 1e-6)

export function createPayrollState(): PayrollState {
  return {
    version: PAYROLL_STATE_VERSION,
    // 예시 값이다. 실제로 쓰기 전에 확인해야 한다
    rates: {
      pension: 4.75,
      health: 3.595,
      care: 13.14,
      employment: 0.9,
      localTax: 10,
      companyEmployment: 1.15,
      accident: 1.47,
    },
    wages: {},
    edits: {},
    closed: {},
    isSeeded: false,
  }
}

function calculatePay(wage: Wage, hours: number) {
  if (wage.type === 'standard') {
    const overtimePay = won((wage.amount * hours * OVERTIME_RATE) / MONTHLY_HOURS)
    return { base: wage.amount, fixedOvertimePay: 0, overtimePay }
  }
  // 총액 = 시급 × (209 + 포함 시간 × 1.5)
  const hourly = wage.amount / (MONTHLY_HOURS + wage.includedHours * OVERTIME_RATE)
  const fixedOvertimePay = won(hourly * wage.includedHours * OVERTIME_RATE)
  const excess = Math.max(hours - wage.includedHours, 0)
  return { base: wage.amount - fixedOvertimePay, fixedOvertimePay, overtimePay: won(hourly * excess * OVERTIME_RATE) }
}

function calculateDeductions(taxable: number, wage: Wage, month: string, rates: Rates, edited: Partial<Deductions>): Deductions {
  const percent = (from: number, rate: number) => won((from * rate) / 100)
  const health = edited.health ?? healthPremium(percent(taxable, rates.health))
  const incomeTax = edited.incomeTax ?? tableIncomeTax(taxable, wage.dependents, wage.children)
  return {
    pension: edited.pension ?? percent(pensionBase(taxable, month), rates.pension),
    health,
    care: edited.care ?? percent(health, rates.care),
    employment: edited.employment ?? percent(taxable, rates.employment),
    incomeTax,
    localTax: edited.localTax ?? percent(incomeTax, rates.localTax),
  }
}

/** 연금, 건강, 장기요양은 직원이 내는 만큼 회사도 낸다 */
function calculateCompanyShare(taxable: number, rates: Rates, deductions: Deductions): CompanyShare {
  return {
    pension: deductions.pension,
    health: deductions.health,
    care: deductions.care,
    employment: won((taxable * rates.companyEmployment) / 100),
    accident: won((taxable * rates.accident) / 100),
  }
}

/** 시험 계정에 붙이는 예시 소속, 직급, 입사일 */
const SAMPLE_PROFILES = [
  { department: '경영지원본부', position: '본부장', joinedAt: '2018-03-02' },
  { department: '인사팀', position: '팀장', joinedAt: '2019-07-15' },
  { department: '외과병동', position: '사원', joinedAt: '2023-02-01' },
  { department: '재무팀', position: '대리', joinedAt: '2021-09-01' },
  { department: '내과병동', position: '과장', joinedAt: '2020-05-18' },
] as const

/** 사용자 id에서 항상 같은 예시 프로필을 고른다 */
function profileOf(userId: string) {
  const sum = [...userId].reduce((total, letter) => total + letter.charCodeAt(0), 0)
  return SAMPLE_PROFILES[sum % SAMPLE_PROFILES.length] ?? SAMPLE_PROFILES[0]
}

function toLine(state: PayrollState, person: PayPerson, wage: Wage, month: string, overtimeOf: OvertimeOf): PayLine {
  const edit = state.edits[`${month}|${person.id}`] ?? { overtimeHours: null, deductions: {} }
  const overtimeHours = edit.overtimeHours ?? overtimeOf(person.id, month)
  const pay = calculatePay(wage, overtimeHours)
  const gross = pay.base + pay.fixedOvertimePay + pay.overtimePay + wage.allowance + wage.mealAllowance
  // 식대는 한도까지 소득세와 4대 보험을 매기지 않는다
  const taxable = gross - Math.min(wage.mealAllowance, MEAL_EXEMPT_LIMIT)
  const deductions = calculateDeductions(taxable, wage, month, state.rates, edit.deductions)
  const totalDeduction = DEDUCTION_KEYS.reduce((sum, key) => sum + deductions[key], 0)
  const company = calculateCompanyShare(taxable, state.rates, deductions)
  return {
    userId: person.id,
    name: person.name,
    wageType: wage.type,
    annualSalary: wage.annualSalary,
    ...(person.profile ?? profileOf(person.id)),
    payDate: `${month}-25`,
    ...pay,
    overtimeHours,
    allowance: wage.allowance,
    mealAllowance: wage.mealAllowance,
    gross,
    deductions,
    totalDeduction,
    net: gross - totalDeduction,
    company,
    companyTotal: Object.values(company).reduce((sum, amount) => sum + amount, 0),
    edit,
  }
}

/** 한 달의 급여 대장. 마감한 달은 확정 금액을, 아니면 지금 설정으로 계산한 값을 돌려준다 */
export function monthLines(state: PayrollState, people: readonly PayPerson[], month: string, overtimeOf: OvertimeOf) {
  const closed = state.closed[month]
  if (closed !== undefined) return { isClosed: true, lines: closed, unsetNames: [] }
  const lines = people.flatMap((person) => {
    const wage = state.wages[person.id]
    return wage === undefined ? [] : [toLine(state, person, wage, month, overtimeOf)]
  })
  const unsetNames = people.filter((person) => state.wages[person.id] === undefined).map((person) => person.name)
  return { isClosed: false, lines, unsetNames }
}

/** 시험용 연봉(원). 직원 순서대로 돌려 쓴다 */
const SAMPLE_ANNUAL_SALARIES = [72_000_000, 54_000_000, 42_000_000, 36_000_000, 48_000_000] as const
const SAMPLE_CLOSED_MONTHS = 3

/** 지난 달 이전의 `YYYY-MM`(가까운 달부터) */
function previousMonths(now: Date, count: number): string[] {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1 - index, 1))
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`
  })
}

/**
 * 처음 한 번, 직원마다 연봉을 넣고 지난 세 달을 마감해 둔다. 내 급여 명세서와 PDF를 바로 볼 수 있게 하려는 시험 데이터다.
 * 이미 넣었거나 직접 입력한 임금이 있으면 건드리지 않는다
 */
export function seedPayroll(
  state: PayrollState,
  people: readonly PayPerson[],
  overtimeOf: OvertimeOf,
  now: Date = new Date(),
): PayrollState {
  if (state.isSeeded || Object.keys(state.wages).length > 0 || Object.keys(state.closed).length > 0) return { ...state, isSeeded: true }
  const wages: Record<string, Wage> = Object.fromEntries(
    people.map((person, index) => {
      const annualSalary = SAMPLE_ANNUAL_SALARIES[index % SAMPLE_ANNUAL_SALARIES.length] ?? SAMPLE_ANNUAL_SALARIES[0]
      return [
        person.id,
        {
          type: 'standard',
          annualSalary,
          amount: monthlyOf(annualSalary),
          includedHours: 0,
          allowance: 100_000,
          mealAllowance: 0,
          dependents: 1,
          children: 0,
        } satisfies Wage,
      ]
    }),
  )
  const seeded: PayrollState = { ...state, wages, isSeeded: true }
  const closed = Object.fromEntries(
    previousMonths(now, SAMPLE_CLOSED_MONTHS).map((month) => [month, monthLines(seeded, people, month, overtimeOf).lines]),
  )
  return { ...seeded, closed }
}

export function setWage(state: PayrollState, people: readonly PayPerson[], userId: string, body: unknown): PayrollResult {
  if (!people.some((person) => person.id === userId)) return fail(404, '직원을 찾을 수 없습니다.')
  if (!isRecord(body)) return fail(400, '요청 본문을 읽을 수 없습니다.')
  const { type, annualSalary, includedHours, allowance, mealAllowance = 0, dependents = 1, children = 0 } = body
  if (type !== 'standard' && type !== 'inclusive') return fail(400, '임금 방식을 골라 주세요.')
  if (!isAnnual(annualSalary) || annualSalary < MONTHS || !isAmount(allowance) || !isAmount(mealAllowance))
    return fail(400, '연봉과 수당을 확인해 주세요.')
  if (!isAmount(dependents) || dependents < 1 || dependents > MAX_DEPENDENTS || !isAmount(children) || children >= dependents) {
    return fail(400, '공제대상가족 수와 자녀 수를 확인해 주세요.')
  }
  if (!isHours(includedHours) || (type === 'inclusive' && includedHours === 0)) return fail(400, '포함된 초과 근무 시간을 확인해 주세요.')
  const wage: Wage = {
    type,
    annualSalary,
    amount: monthlyOf(annualSalary),
    includedHours: type === 'inclusive' ? includedHours : 0,
    allowance,
    mealAllowance,
    dependents,
    children,
  }
  return { ok: true, state: { ...state, wages: { ...state.wages, [userId]: wage } } }
}

export function setRates(state: PayrollState, body: unknown): PayrollResult {
  const rates = { ...state.rates }
  for (const key of RATE_KEYS) {
    const value = isRecord(body) ? body[key] : undefined
    if (typeof value !== 'number' || value < 0 || value > 100) return fail(400, '요율은 0에서 100 사이로 입력해 주세요.')
    rates[key] = value
  }
  return { ok: true, state: { ...state, rates } }
}

function readEdit(body: unknown): LineEdit | undefined {
  if (!isRecord(body) || !isRecord(body['deductions'])) return undefined
  const hours = body['overtimeHours']
  if (hours !== null && !isHours(hours)) return undefined
  const deductions: Partial<Deductions> = {}
  for (const key of DEDUCTION_KEYS) {
    const value = body['deductions'][key]
    if (value === undefined) continue
    if (!isAmount(value)) return undefined
    deductions[key] = value
  }
  return { overtimeHours: hours, deductions }
}

export function editLine(state: PayrollState, people: readonly PayPerson[], month: string, userId: string, body: unknown): PayrollResult {
  if (state.closed[month] !== undefined) return fail(409, '마감한 달은 고칠 수 없습니다.')
  if (!people.some((person) => person.id === userId) || state.wages[userId] === undefined) return fail(404, '급여 대상이 아닙니다.')
  const edit = readEdit(body)
  if (edit === undefined) return fail(400, '초과 시간과 공제 금액을 확인해 주세요.')
  return { ok: true, state: { ...state, edits: { ...state.edits, [`${month}|${userId}`]: edit } } }
}

export function closeMonth(state: PayrollState, people: readonly PayPerson[], month: string, overtimeOf: OvertimeOf): PayrollResult {
  const { isClosed, lines } = monthLines(state, people, month, overtimeOf)
  if (isClosed) return fail(409, '이미 마감한 달입니다.')
  if (lines.length === 0) return fail(400, '급여 대상이 없습니다. 급여 설정에서 임금을 먼저 입력해 주세요.')
  return { ok: true, state: { ...state, closed: { ...state.closed, [month]: lines } } }
}

export function reopenMonth(state: PayrollState, month: string): PayrollResult {
  if (state.closed[month] === undefined) return fail(409, '마감하지 않은 달입니다.')
  const closed = Object.fromEntries(Object.entries(state.closed).filter(([key]) => key !== month))
  return { ok: true, state: { ...state, closed } }
}

/** 한 사람의 마감된 명세서(최근 달부터) */
export function payslipsOf(state: PayrollState, userId: string) {
  return Object.entries(state.closed)
    .flatMap(([month, lines]) => lines.filter((line) => line.userId === userId).map((line) => ({ month, ...line })))
    .sort((a, b) => b.month.localeCompare(a.month))
}

/** 마감한 달의 급여 전표. 차변은 급여와 회사 부담분, 대변은 떼어 둔 돈(예수금)과 줄 돈(미지급비용, 미지급급여)이다. 마감 전이면 null */
export function voucherOf(state: PayrollState, month: string) {
  const lines = state.closed[month]
  if (lines === undefined) return null
  const total = (pick: (line: PayLine) => number) => lines.reduce((sum, line) => sum + pick(line), 0)
  const credit = (account: string, detail: string, amount: number) => ({ account, detail, debit: 0, credit: amount })
  const entries = [
    { account: '급여', detail: `${month} 급여`, debit: total((line) => line.gross), credit: 0 },
    { account: '복리후생비', detail: '4대 보험 회사 부담분', debit: total((line) => line.companyTotal), credit: 0 },
    credit(
      '예수금',
      '국민연금',
      total((line) => line.deductions.pension),
    ),
    credit(
      '예수금',
      '건강보험(장기요양 포함)',
      total((line) => line.deductions.health + line.deductions.care),
    ),
    credit(
      '예수금',
      '고용보험',
      total((line) => line.deductions.employment),
    ),
    credit(
      '예수금',
      '소득세',
      total((line) => line.deductions.incomeTax),
    ),
    credit(
      '예수금',
      '지방소득세',
      total((line) => line.deductions.localTax),
    ),
    credit(
      '미지급비용',
      '4대 보험 회사 부담분',
      total((line) => line.companyTotal),
    ),
    credit(
      '미지급급여',
      '직원이 받는 금액',
      total((line) => line.net),
    ),
  ].filter((entry) => entry.debit !== 0 || entry.credit !== 0)
  const [year, monthNumber] = month.split('-').map(Number)
  // 다음 달의 0일은 이번 달의 말일이다
  const lastDay = new Date(Date.UTC(year ?? 0, monthNumber ?? 0, 0)).toISOString().slice(0, 10)
  return {
    date: lastDay,
    headcount: lines.length,
    employees: lines.map(({ userId, name, gross, totalDeduction, net, companyTotal }) => ({
      userId,
      name,
      gross,
      totalDeduction,
      net,
      companyTotal,
    })),
    entries,
    totalDebit: entries.reduce((sum, entry) => sum + entry.debit, 0),
    totalCredit: entries.reduce((sum, entry) => sum + entry.credit, 0),
  }
}
