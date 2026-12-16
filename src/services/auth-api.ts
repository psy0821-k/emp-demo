import { PASSWORD_PATH } from '../configs/auth-config'
import type { HttpClient } from '../types/api-types'

export interface PasswordChangeBody {
  currentPassword: string
  newPassword: string
}

/** 본인 비밀번호 변경. 성공하면 응답 본문이 없다 */
export async function changePassword(client: HttpClient, body: PasswordChangeBody): Promise<void> {
  await client.post<void>(PASSWORD_PATH, body)
}
