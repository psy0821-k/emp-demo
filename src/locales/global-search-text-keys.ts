export type GlobalSearchTextKey =
  | 'pageTitle'
  | 'boxLabel'
  | 'guide'
  | 'employee'
  | 'patient'
  | 'partner'
  | 'item'
  | 'asset'
  | 'document'
  | 'loading'
  | 'loadFailed'
  | 'empty'

export type GlobalSearchText = (key: GlobalSearchTextKey) => string
