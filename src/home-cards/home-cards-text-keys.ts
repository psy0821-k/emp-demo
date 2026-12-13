export type HomeCardsTextKey =
  | 'title'
  | 'loading'
  | 'loadFailed'
  | 'retry'
  | 'empty'
  | 'approvalTodo'
  | 'todayAppointment'
  | 'lowStock'
  | 'brokenAsset'
  | 'openRepair'
  | 'overdueCheck'
  | 'followUp'
  | 'supplyWaiting'
  | 'expiringContract'
  | 'overdueFacility'

export type HomeCardsText = (key: HomeCardsTextKey) => string
