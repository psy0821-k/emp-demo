import { ApiError } from '../api/api-error'
import type { HttpClient } from '../types/api-types'
import type { AuthUser } from '../contexts/AuthContext'

export function isUnauthorized(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401
}

/** 현재 로그인한 사용자를 가져온다. 로그인되어 있지 않으면 null */
export async function fetchCurrentUser(client: HttpClient, path: string): Promise<AuthUser | null> {
  try {
    return await client.get<AuthUser>(path, { skipAuthRefresh: true })
  } catch (error) {
    if (isUnauthorized(error)) return null
    throw error
  }
}
