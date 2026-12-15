import type { FormText, FormTextKey } from './form-text-keys'

const MESSAGES: Record<FormTextKey, string> = {
  required: '입력해 주세요.',
  choose: '선택해 주세요.',
  check: '체크해 주세요.',
  minLength: '{limit}자 이상 입력해 주세요.',
  maxLength: '{limit}자 이하로 입력해 주세요.',
  number: '숫자를 입력해 주세요.',
  min: '{limit} 이상 입력해 주세요.',
  max: '{limit} 이하로 입력해 주세요.',
  minItems: '{limit}개 이상 선택해 주세요.',
  maxItems: '{limit}개 이하로 선택해 주세요.',
  fileType: '{limit} 파일만 올릴 수 있습니다.',
  fileSize: '{limit}MB 이하의 파일을 선택해 주세요.',
  datetime: '날짜와 시각 형식이 아닙니다.',
  email: '이메일 형식이 아닙니다.',
  url: 'http 또는 https 주소를 입력해 주세요.',
  date: '날짜 형식이 아닙니다.',
  invalidField: '입력값을 확인해 주세요.',
  unknownServer: '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.',
  pending: '처리 중…',
}

/** 폼의 검증 문구 */
export const formText: FormText = (key, values) => MESSAGES[key].replace('{limit}', String(values?.limit))

/** 화면에서 쓰는 폼 문구 */
export function useFormText(): FormText {
  return formText
}
