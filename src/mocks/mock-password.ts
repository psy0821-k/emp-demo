/** 목 서버용 비밀번호 해시. 실제 서버는 argon2, bcrypt 같은 느린 해시를 쓴다 */
const encoder = new TextEncoder()

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

export function createSalt(): string {
  return toHex(crypto.getRandomValues(new Uint8Array(16)))
}

/** 솔트와 비밀번호를 SHA-256으로 해시한다. 평문은 어디에도 남기지 않는다 */
export async function hashPassword(password: string, salt: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(`${salt}:${password}`))
  return toHex(new Uint8Array(digest))
}
