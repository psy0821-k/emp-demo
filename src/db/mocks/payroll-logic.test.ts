import { describe, expect, test } from 'vitest'
import { createPayrollState, monthLines, monthlyOf, seedPayroll, setWage } from './payroll-logic'
import type { PayrollState } from './payroll-logic'

const PEOPLE = [
  { id: 'u1', name: '김하나' },
  { id: 'u2', name: '이둘' },
]
const noOvertime = () => 0
const NOW = new Date('2026-12-22T09:00:00Z')

function stateOf(result: ReturnType<typeof setWage>): PayrollState {
  if (!result.ok) throw new Error(result.message)
  return result.state
}

describe('연봉 기준 월 급여', () => {
  test('연봉을 12로 나누고 원 아래는 버린다', () => {
    expect(monthlyOf(72_000_000)).toBe(6_000_000)
    expect(monthlyOf(50_000_000)).toBe(4_166_666)
  })

  test('연봉으로 임금을 저장하면 월 금액이 따라 계산된다', () => {
    const state = stateOf(
      setWage(createPayrollState(), PEOPLE, 'u1', { type: 'standard', annualSalary: 48_000_000, includedHours: 0, allowance: 100_000 }),
    )
    expect(state.wages['u1']).toMatchObject({ annualSalary: 48_000_000, amount: 4_000_000, allowance: 100_000 })
  })

  test('연봉이 없거나 0이면 거절한다', () => {
    const body = { type: 'standard', includedHours: 0, allowance: 0 }
    expect(setWage(createPayrollState(), PEOPLE, 'u1', body).ok).toBe(false)
    expect(setWage(createPayrollState(), PEOPLE, 'u1', { ...body, annualSalary: 0 }).ok).toBe(false)
  })

  test('없는 직원은 404다', () => {
    const result = setWage(createPayrollState(), PEOPLE, 'none', {
      type: 'standard',
      annualSalary: 36_000_000,
      includedHours: 0,
      allowance: 0,
    })
    expect(result).toMatchObject({ ok: false, status: 404 })
  })
})

describe('급여 줄 계산', () => {
  test('월 급여에서 공제를 뺀 값이 실수령액이고 연봉이 줄에 담긴다', () => {
    const state = stateOf(
      setWage(createPayrollState(), PEOPLE, 'u1', { type: 'standard', annualSalary: 60_000_000, includedHours: 0, allowance: 0 }),
    )
    const line = monthLines(state, PEOPLE, '2026-11', noOvertime).lines[0]
    expect(line).toBeDefined()
    expect(line?.annualSalary).toBe(60_000_000)
    expect(line?.base).toBe(5_000_000)
    expect(line?.net).toBe((line?.gross ?? 0) - (line?.totalDeduction ?? 0))
    expect(line?.payDate).toBe('2026-11-25')
    expect(line?.department).not.toBe('')
  })

  test('계정에 직원이 연결되어 있으면 그 직원의 소속, 직급, 입사일을 쓴다', () => {
    const profile = { department: '내과병동', position: '대리', joinedAt: '2024-01-02' }
    const people = [{ id: 'u1', name: '김하나', profile }]
    const state = stateOf(
      setWage(createPayrollState(), people, 'u1', { type: 'standard', annualSalary: 36_000_000, includedHours: 0, allowance: 0 }),
    )
    expect(monthLines(state, people, '2026-11', noOvertime).lines[0]).toMatchObject(profile)
  })
})

describe('시험 데이터', () => {
  test('처음 한 번 연봉을 넣고 지난 세 달을 마감한다', () => {
    const state = seedPayroll(createPayrollState(), PEOPLE, noOvertime, NOW)
    expect(Object.keys(state.wages)).toEqual(['u1', 'u2'])
    expect(Object.keys(state.closed).sort()).toEqual(['2026-09', '2026-10', '2026-11'])
    expect(state.isSeeded).toBe(true)
  })

  test('이미 넣었거나 직접 입력한 임금이 있으면 건드리지 않는다', () => {
    const entered = stateOf(
      setWage(createPayrollState(), PEOPLE, 'u1', { type: 'standard', annualSalary: 30_000_000, includedHours: 0, allowance: 0 }),
    )
    const seeded = seedPayroll(entered, PEOPLE, noOvertime, NOW)
    expect(seeded.wages['u1']?.annualSalary).toBe(30_000_000)
    expect(seeded.wages['u2']).toBeUndefined()
    expect(seeded.closed).toEqual({})
  })

  test('연도를 넘어가는 달도 맞게 센다', () => {
    const state = seedPayroll(createPayrollState(), PEOPLE, noOvertime, new Date('2027-01-10T00:00:00Z'))
    expect(Object.keys(state.closed).sort()).toEqual(['2026-10', '2026-11', '2026-12'])
  })
})

describe('간이세액표와 상·하한', () => {
  const lineOf = (body: Record<string, number>, month: string) => {
    const wage = { type: 'standard', includedHours: 0, allowance: 0, ...body }
    const state = stateOf(setWage(createPayrollState(), PEOPLE, 'u1', wage))
    return monthLines(state, PEOPLE, month, noOvertime).lines[0]
  }

  test('식대는 20만원까지 빼고 가족 수와 자녀 수로 세액을 읽는다', () => {
    const line = lineOf({ annualSalary: 36_000_000, mealAllowance: 250_000 }, '2026-12')
    expect(line).toMatchObject({ gross: 3_250_000, deductions: { pension: 144_875, incomeTax: 77_770 } })
    expect(lineOf({ annualSalary: 36_000_000, dependents: 3, children: 1 }, '2026-12')?.deductions.incomeTax).toBe(11_110)
  })

  test('국민연금 상한은 지급 달에 따라 다르고 1,000만원을 넘으면 계산식을 쓴다', () => {
    const body = { annualSalary: 1_200_000_000 }
    expect(lineOf(body, '2026-06')?.deductions.pension).toBe(302_575)
    expect(lineOf(body, '2026-07')?.deductions.pension).toBe(313_025)
    expect(lineOf(body, '2026-12')?.deductions.incomeTax).toBe(38_392_000)
    expect(lineOf({ annualSalary: 2_400_000_000 }, '2026-12')?.deductions.health).toBe(4_591_740)
  })

  test('자녀 수가 공제대상가족 수 이상이면 거절한다', () => {
    const body = { type: 'standard', annualSalary: 36_000_000, includedHours: 0, allowance: 0, dependents: 2, children: 2 }
    expect(setWage(createPayrollState(), PEOPLE, 'u1', body).ok).toBe(false)
  })
})
