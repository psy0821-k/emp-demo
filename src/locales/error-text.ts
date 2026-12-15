import type { ErrorText, ErrorTextKey } from './error-text-keys'

const MESSAGES: Record<ErrorTextKey, string> = {
  notFoundTitle: '페이지를 찾을 수 없습니다',
  notFoundDescription: '주소가 바뀌었거나 없는 페이지입니다. 주소를 다시 확인해 주세요.',
  forbiddenTitle: '접근 권한이 없습니다',
  forbiddenDescription: '이 화면을 볼 권한이 없습니다. 필요하면 관리자에게 문의해 주세요.',
  errorTitle: '문제가 발생했습니다',
  errorDescription: '화면을 불러오는 중 오류가 났습니다. 다시 시도해 주세요.',
  maintenanceTitle: '점검 중입니다',
  maintenanceDescription: '더 나은 서비스를 위해 점검하고 있습니다. 잠시 뒤에 다시 이용해 주세요.',
  maintenanceEnds: '예상 종료',
  maintenanceContact: '문의',
  goHome: '홈으로',
  goBack: '이전 화면으로',
  retry: '다시 시도',
  recheck: '다시 확인',
}

export const errorText: ErrorText = (key) => MESSAGES[key]

/** 오류 화면 문구 */
export function useErrorText(): ErrorText {
  return errorText
}

/** 날짜 표기에 쓰는 언어 */
export function useErrorLocale(): string {
  return 'ko-KR'
}
