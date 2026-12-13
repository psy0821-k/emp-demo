export type FeedbackTextKey =
  | 'confirm'
  | 'cancel'
  | 'close'
  | 'processing'
  | 'failed'
  | 'success'
  | 'error'
  | 'info'
  | 'warning'

export type FeedbackText = (key: FeedbackTextKey) => string
