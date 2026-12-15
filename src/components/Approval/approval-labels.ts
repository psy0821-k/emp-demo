/** 결재 값과 문구 키, 상태 색의 대응 */
export const FORM_KEYS = { general: 'formGeneral', leave: 'formLeave', expense: 'formExpense' } as const
export const STATUS_KEYS = {
  pending: 'statusPending',
  approved: 'statusApproved',
  rejected: 'statusRejected',
  withdrawn: 'statusWithdrawn',
} as const
export const STATUS_TONES = { pending: 'warn', approved: 'ok', rejected: 'danger', withdrawn: 'neutral' } as const
export const LEAVE_KEYS = { annual: 'leaveAnnual', half: 'leaveHalf', sick: 'leaveSick' } as const
