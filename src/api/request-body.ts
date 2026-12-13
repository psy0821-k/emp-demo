/** JSON으로 바꾸면 내용이 사라지는 본문 */
function isUnsupportedBody(body: unknown): boolean {
  const binaryTypes = [URLSearchParams, Blob, ArrayBuffer, ReadableStream, Map, Set]
  return (
    typeof body === 'function' ||
    typeof body === 'symbol' ||
    ArrayBuffer.isView(body) ||
    binaryTypes.some((type) => body instanceof type)
  )
}

/**
 * 본문을 전송 형태로 바꾼다. 보낼 수 있는 것은 JSON으로 바꿀 수 있는 값과 FormData다.
 * 그 밖의 본문과 직렬화할 수 없는 값(BigInt, 순환 참조)은 TypeError를 던진다.
 */
export function serializeBody(body: unknown): string | FormData | undefined {
  if (body === undefined || body instanceof FormData) return body
  if (isUnsupportedBody(body)) {
    throw new TypeError('지원하지 않는 요청 본문입니다. JSON으로 바꿀 수 있는 값이나 FormData만 보낼 수 있습니다.')
  }
  return JSON.stringify(body)
}
