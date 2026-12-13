export type BulkTextKey =
  | 'selected'
  | 'clearSelection'
  | 'processing'
  | 'succeeded'
  | 'failedCount'
  | 'failedIds'
  | 'retryFailed'
  | 'dismiss'
  | 'confirmMessage'
  | 'confirm'
  | 'cancel'
  | 'overLimit'

export type BulkText = (key: BulkTextKey) => string
