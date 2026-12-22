export type AdminTextKey =
  | 'menuLabel'
  | 'skipToContent'
  | 'logout'
  | 'save'
  | 'cancel'
  | 'saving'
  | 'emptyValue'
  | 'openMenu'
  | 'closeMenu'
  | 'theme'
  | 'themeLight'
  | 'themeDark'
  | 'themeSystem'
  | 'language'

export type AdminText = (key: AdminTextKey) => string
