/**
 * @security 요청 경로와 화면 주소에 넣는 id의 규칙. 이 형식이 아니면 요청을 보내지 않는다.
 */
const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/

/** 경로에 넣어도 되는 id 형식인지 확인한다 */
export function isSafeId(id: string): boolean {
  return ID_PATTERN.test(id)
}

/** 경로의 id 조각. 형식이 다르면 요청을 보내지 않는다 */
export function segment(id: string): string {
  if (!isSafeId(id)) throw new Error('id 형식이 올바르지 않습니다.')
  return encodeURIComponent(id)
}
