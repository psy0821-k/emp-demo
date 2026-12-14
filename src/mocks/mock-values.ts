/** 목 서버가 요청 값을 읽고 확인할 때 함께 쓰는 함수 */

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** 글자가 아니면 빈 글자, 글자면 앞뒤 공백을 뗀다 */
export const text = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')

/** YYYY-MM-DD 형식의 날짜인지 */
export const isDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))

export const isDateValue = (value: unknown): value is string => typeof value === 'string' && isDate(value)

/** 본문이 JSON이 아니면 undefined */
export const readJson = (request: Request): Promise<unknown> => request.json().catch(() => undefined)
