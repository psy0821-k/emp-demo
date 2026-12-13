import { z } from 'zod'
import type { PagePermissions } from './permission-types'

const flagSchema = z.union([z.literal(0), z.literal(1)]).transform((flag) => flag === 1)

const permissionsSchema = z.record(
  z.string(),
  z.object({ create: flagSchema, read: flagSchema, update: flagSchema, delete: flagSchema }),
)

/**
 * 서버의 1, 0 권한을 boolean으로 바꾼다. 변환은 이 한 곳에서만 한다.
 * 권한이 없으면 빈 권한, 형태가 다르거나 0, 1이 아닌 값이 있으면 오류를 던진다.
 */
export function parsePermissions(raw: unknown): PagePermissions {
  return permissionsSchema.parse(raw ?? {})
}
