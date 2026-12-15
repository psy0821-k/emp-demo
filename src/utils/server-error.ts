import { formText } from '../locales/form-text'

/** 서버가 돌려준 오류. api 모듈의 ParsedApiError와 같은 모양이다 */
export interface ServerError {
  message: string
  fieldErrors?: Record<string, string> | undefined
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== ''
}

/** 값이 없는 입력칸은 오류가 아니다. 문자열이 아닌 오류는 기본 문구로 바꾼다 */
function toFieldErrors(value: unknown): Record<string, string> | undefined {
  if (!isRecord(value)) return undefined
  const entries = Object.entries(value)
    .filter(([, text]) => text !== null && text !== undefined)
    .map(([name, text]) => [name, isText(text) ? text : formText('invalidField')])
  return entries.length === 0 ? undefined : Object.fromEntries(entries)
}

/** 서버 응답은 믿지 않는다. 화면에 넣을 수 있는 문자열만 남긴다 */
function toServerError(value: unknown): ServerError {
  if (!isRecord(value)) return { message: formText('unknownServer') }
  const rawMessage = value['message']
  const message = isText(rawMessage) ? rawMessage : formText('unknownServer')
  const fieldErrors = toFieldErrors(value['fieldErrors'])
  return fieldErrors === undefined ? { message } : { message, fieldErrors }
}

/** 던져진 값에서 서버 오류를 꺼낸다. api 모듈의 에러는 parsed에 담겨 있다 */
export function getServerError(error: unknown): ServerError {
  return toServerError(isRecord(error) ? error['parsed'] : undefined)
}

export interface SplitServerError {
  /** 폼에 있는 입력칸의 오류 */
  fieldErrors: [string, string][]
  /** 폼 상단에 보여 줄 한 줄. 모두 입력칸에 붙었으면 없다 */
  formMessage?: string | undefined
}

/** 서버 오류를 입력칸 오류와 폼 상단 문구로 나눈다 */
export function splitServerError(error: ServerError, fieldNames: string[]): SplitServerError {
  const entries = Object.entries(error.fieldErrors ?? {})
  // 첫 오류 입력칸을 고를 수 있게 폼의 순서를 따른다
  const byName = new Map(entries)
  const fieldErrors = fieldNames.flatMap((name): [string, string][] => {
    const text = byName.get(name)
    return text === undefined ? [] : [[name, text]]
  })
  const unknown = entries.filter(([name]) => !fieldNames.includes(name)).map(([, text]) => text)
  if (entries.length === 0) return { fieldErrors, formMessage: error.message }
  return { fieldErrors, formMessage: unknown.length === 0 ? undefined : unknown.join(' ') }
}
