import table from '../../../server/src/main/resources/income-tax-table.json'

/** 법령과 고시가 정한 금액. 서버(StatutoryRules.java)와 같은 값이며, 바뀌면 함께 고친다. 세액표는 서버의 파일을 그대로 읽는다 */

/** 식대 비과세 월 한도 */
export const MEAL_EXEMPT_LIMIT = 200_000

/** 국민연금 기준소득월액 하한, 상한. 2026년 7월분부터 바뀐다 */
const PENSION_CHANGE = '2026-07'
const PENSION_BEFORE = { min: 400_000, max: 6_370_000 }
const PENSION_AFTER = { min: 410_000, max: 6_590_000 }

/** 건강보험 보수월액보험료 본인 부담 하한, 상한(고시의 총액 20,160원과 9,183,480원의 절반) */
const HEALTH_MIN = 10_080
const HEALTH_MAX = 4_591_740

const TABLE_TOP = 10_000_000
const TABLE_DEPENDENTS = 11

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

/** month는 `YYYY-MM`이다 */
export function pensionBase(taxable: number, month: string): number {
  const { min, max } = month < PENSION_CHANGE ? PENSION_BEFORE : PENSION_AFTER
  return clamp(Math.floor(taxable / 1_000) * 1_000, min, max)
}

export const healthPremium = (calculated: number) => clamp(calculated, HEALTH_MIN, HEALTH_MAX)

/** 표의 한 줄은 [이상, 미만(천원), 공제대상가족 1~11명의 세액]이다. 11명을 넘으면 넘는 만큼 더 뺀다 */
function column(row: readonly number[], dependents: number): number {
  const of = (count: number) => row[count + 1] ?? 0
  if (dependents <= TABLE_DEPENDENTS) return of(dependents)
  const eleven = of(TABLE_DEPENDENTS)
  return Math.max(eleven - (of(TABLE_DEPENDENTS - 1) - eleven) * (dependents - TABLE_DEPENDENTS), 0)
}

/** 10,000천원 초과: 10,000천원의 세액에 구간별 금액을 더한다 */
function aboveTable(taxable: number): number {
  const over = (from: number, permyriad: number) => Math.floor(((taxable - from) * permyriad) / 10_000)
  // 98%에 세율을 곱한 값을 만분율로 쓴다
  if (taxable <= 14_000_000) return over(10_000_000, 98 * 35) + 25_000
  if (taxable <= 28_000_000) return 1_397_000 + over(14_000_000, 98 * 38)
  if (taxable <= 30_000_000) return 6_610_600 + over(28_000_000, 98 * 40)
  if (taxable <= 45_000_000) return 7_394_600 + over(30_000_000, 4_000)
  if (taxable <= 87_000_000) return 13_394_600 + over(45_000_000, 4_200)
  return 31_034_600 + over(87_000_000, 4_500)
}

function tableTax(taxable: number, dependents: number): number {
  const top = table.rows[table.rows.length - 1] ?? []
  if (taxable >= TABLE_TOP) return column(top, dependents) + (taxable > TABLE_TOP ? aboveTable(taxable) : 0)
  const thousands = Math.floor(taxable / 1_000)
  const row = table.rows.find(([from = 0, to = 0]) => thousands >= from && thousands < to)
  return row === undefined ? 0 : column(row, dependents)
}

function childCredit(children: number): number {
  if (children === 0) return 0
  return children === 1 ? 20_830 : 45_830 + (children - 2) * 33_330
}

/** 간이세액표의 세액. children은 8세 이상 20세 이하 자녀 수다 */
export const incomeTax = (taxable: number, dependents: number, children: number) =>
  Math.max(tableTax(taxable, dependents) - childCredit(children), 0)
