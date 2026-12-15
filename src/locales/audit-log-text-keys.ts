export type AuditLogTextKey =
  | 'pageTitle'
  | 'actor'
  | 'from'
  | 'to'
  | 'time'
  | 'action'
  | 'target'
  | 'login'
  | 'loginFail'
  | 'create'
  | 'update'
  | 'delete'
  | 'loading'
  | 'loadFailed'
  | 'empty'

export type AuditLogText = (key: AuditLogTextKey) => string
