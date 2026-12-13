import { digitsOnly } from './digits'

const BUSINESS_NUMBER_LENGTH = 10
const WEIGHTS = [1, 3, 7, 1, 3, 7, 1, 3, 5]

/** 숫자만 남기고 10자리까지 자른다. onChange로 넘기는 순수 값이다 */
export function normalizeBusinessNumber(raw: string): string {
  return digitsOnly(raw, BUSINESS_NUMBER_LENGTH)
}

/** 123-45-67890 서식을 넣는다(입력 중간 상태 포함) */
export function formatBusinessNumber(digits: string): string {
  const normalized = normalizeBusinessNumber(digits)
  return [normalized.slice(0, 3), normalized.slice(3, 5), normalized.slice(5)].filter((part) => part !== '').join('-')
}

/**
 * 10자리 숫자와 검증 숫자(마지막 자리)가 맞는지 확인한다. 형식 검증일 뿐이며 실제 등록 여부는 서버가 확인해야 한다.
 */
export function isValidBusinessNumber(digits: string): boolean {
  if (!/^\d{10}$/.test(digits)) return false
  const numbers = [...digits].map(Number)
  const weighted = WEIGHTS.reduce((sum, weight, index) => sum + (numbers[index] ?? 0) * weight, 0)
  const sum = weighted + Math.floor(((numbers[8] ?? 0) * 5) / 10)
  return (10 - (sum % 10)) % 10 === numbers[9]
}
