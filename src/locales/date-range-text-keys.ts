export type DateRangeTextKey =
  | 'rangeStart'
  | 'rangeEnd'
  | 'incomplete'
  | 'invalid'
  | 'reversed'
  | 'tooLong'
  | 'today'
  | 'yesterday'
  | 'last7'
  | 'last30'
  | 'thisMonth'
  | 'lastMonth'

export type DateRangeText = (key: DateRangeTextKey) => string
