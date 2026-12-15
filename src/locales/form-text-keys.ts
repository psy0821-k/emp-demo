export type FormTextKey =
  | 'required'
  | 'choose'
  | 'check'
  | 'minLength'
  | 'maxLength'
  | 'number'
  | 'min'
  | 'max'
  | 'minItems'
  | 'maxItems'
  | 'fileType'
  | 'fileSize'
  | 'datetime'
  | 'email'
  | 'url'
  | 'date'
  | 'invalidField'
  | 'unknownServer'
  | 'pending'

/** limit은 글자 수, 숫자, 개수, 크기(MB)의 한계값이거나 허용 확장자 목록이다 */
export type FormText = (key: FormTextKey, values?: { limit: number | string }) => string
