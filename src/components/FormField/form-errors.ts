import { ApiError, NetworkError } from '../../api/api-error'

export interface FormErrors<Field extends string> {
  /** 입력칸별 오류 문구 */
  fields: Partial<Record<Field, string>>
  /** 입력칸에 붙이지 못한 오류 문구(폼 위에 보인다) */
  form: string | undefined
}

/** 오류 코드를 특정 입력칸의 문구로 바꾸는 규칙 */
export type CodeFields<Field extends string> = Record<string, { field: Field; message: string }>

/**
 * 서버 오류를 입력칸 오류와 폼 오류로 나눈다. `fieldErrors`의 알려진 입력칸은 그 칸 아래에,
 * 모르는 입력칸과 그 밖의 서버 오류는 폼 위에 보인다. 서버 문구가 아닌 예상 밖 오류(응답 모양 불일치 등)는
 * 내부 문구를 드러내지 않고 `fallback`을 쓴다. 요청 본문은 문구에 넣지 않는다.
 */
export function toFormErrors<Field extends string>(
  error: unknown,
  knownFields: readonly Field[],
  fallback: string,
  codeFields: CodeFields<Field> = {},
): FormErrors<Field> {
  if (!(error instanceof ApiError) && !(error instanceof NetworkError)) return { fields: {}, form: fallback }

  const { fieldErrors, code, message } = error.parsed
  const fields: Partial<Record<Field, string>> = {}
  const extra: string[] = []
  for (const [name, text] of Object.entries(fieldErrors ?? {})) {
    const field = knownFields.find((candidate) => candidate === name)
    if (field === undefined) extra.push(text)
    else fields[field] = text
  }
  const coded = code === undefined ? undefined : codeFields[code]
  if (coded !== undefined) fields[coded.field] = coded.message

  if (Object.keys(fields).length === 0 && extra.length === 0) return { fields, form: message === '' ? fallback : message }
  return { fields, form: extra[0] }
}
