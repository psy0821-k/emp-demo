export type ErrorTextKey =
  | 'notFoundTitle'
  | 'notFoundDescription'
  | 'forbiddenTitle'
  | 'forbiddenDescription'
  | 'errorTitle'
  | 'errorDescription'
  | 'maintenanceTitle'
  | 'maintenanceDescription'
  | 'maintenanceEnds'
  | 'maintenanceContact'
  | 'goHome'
  | 'goBack'
  | 'retry'
  | 'recheck'

export type ErrorText = (key: ErrorTextKey) => string
