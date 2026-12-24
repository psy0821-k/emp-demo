/** 배열이 아닌 객체인지. 형식을 모르는 값의 속성을 읽기 전에 확인한다 */
export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
