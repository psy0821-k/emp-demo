export type PermissionTextKey =
  | 'forbiddenTitle'
  | 'forbiddenDescription'
  | 'checking'
  | 'retry'
  | 'unauthorized'
  | 'forbidden'
  | 'timeout'
  | 'invalid'
  | 'failed'

export type PermissionText = (key: PermissionTextKey) => string
