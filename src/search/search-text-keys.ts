export type SearchTextKey =
  | 'keyword'
  | 'submit'
  | 'match'
  | 'contains'
  | 'exact'

export type SearchText = (key: SearchTextKey) => string
