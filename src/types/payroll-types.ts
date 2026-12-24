import { z } from 'zod'

export const DEDUCTION_KEYS = ['pension', 'health', 'care', 'employment', 'incomeTax', 'localTax'] as const
export const WAGE_TYPES = ['standard', 'inclusive'] as const

/** companyEmployment와 accident(산재보험)는 회사만 내는 요율이다 */
export const RATE_KEYS = ['pension', 'health', 'care', 'employment', 'localTax', 'companyEmployment', 'accident'] as const

export type DeductionKey = (typeof DEDUCTION_KEYS)[number]
export type WageType = (typeof WAGE_TYPES)[number]

const amounts = z.object({
  pension: z.number(),
  health: z.number(),
  care: z.number(),
  employment: z.number(),
  incomeTax: z.number(),
  localTax: z.number(),
})

/** 소득세는 간이세액표로 계산해 요율이 없다 */
const ratesSchema = amounts.omit({ incomeTax: true }).extend({ companyEmployment: z.number(), accident: z.number() })

const lineSchema = z.object({
  userId: z.string(),
  name: z.string(),
  wageType: z.enum(WAGE_TYPES),
  annualSalary: z.number(),
  /** 명세서에 보일 소속, 직급, 입사일, 지급일. 주지 않는 서버는 빈 글자로 본다 */
  department: z.string().default(''),
  position: z.string().default(''),
  joinedAt: z.string().default(''),
  payDate: z.string().default(''),
  base: z.number(),
  fixedOvertimePay: z.number(),
  overtimeHours: z.number(),
  overtimePay: z.number(),
  allowance: z.number(),
  mealAllowance: z.number().default(0),
  gross: z.number(),
  deductions: amounts,
  totalDeduction: z.number(),
  net: z.number(),
  companyTotal: z.number(),
  edit: z.object({ overtimeHours: z.number().nullable(), deductions: amounts.partial() }),
})

export const ledgerSchema = z.object({ isClosed: z.boolean(), lines: z.array(lineSchema), unsetNames: z.array(z.string()) })
export const payslipListSchema = z.array(lineSchema.extend({ month: z.string() }))

export const voucherSchema = z.object({
  voucher: z
    .object({
      date: z.string(),
      headcount: z.number(),
      employees: z.array(
        z.object({
          userId: z.string(),
          name: z.string(),
          gross: z.number(),
          totalDeduction: z.number(),
          net: z.number(),
          companyTotal: z.number(),
        }),
      ),
      entries: z.array(z.object({ account: z.string(), detail: z.string(), debit: z.number(), credit: z.number() })),
      totalDebit: z.number(),
      totalCredit: z.number(),
    })
    .nullable(),
})

const wageSchema = z.object({
  type: z.enum(WAGE_TYPES),
  /** 연봉(원). 월 금액은 연봉 ÷ 12(원 아래 버림)다 */
  annualSalary: z.number(),
  amount: z.number(),
  includedHours: z.number(),
  allowance: z.number(),
  /** 식대(한도까지 비과세), 본인을 포함한 공제대상가족 수, 8~20세 자녀 수 */
  mealAllowance: z.number().default(0),
  dependents: z.number().default(1),
  children: z.number().default(0),
})

export const settingsSchema = z.object({
  rates: ratesSchema,
  employees: z.array(z.object({ userId: z.string(), name: z.string(), wage: wageSchema.nullable() })),
})

export type PayLine = z.infer<typeof lineSchema>
export type Payslip = z.infer<typeof payslipListSchema>[number]
export type Wage = z.infer<typeof wageSchema>
export type Rates = z.infer<typeof ratesSchema>
export type PayEdit = PayLine['edit']
export type Voucher = NonNullable<z.infer<typeof voucherSchema>['voucher']>
