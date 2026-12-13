import type { PermissionText, PermissionTextKey } from './permission-text-keys'

const MESSAGES: Record<PermissionTextKey, string> = {
  forbiddenTitle: '권한이 없습니다',
  forbiddenDescription: '이 페이지를 볼 수 있는 권한이 없습니다. 관리자에게 문의해 주세요.',
  checking: '권한을 확인하고 있습니다.',
  retry: '다시 시도',
  unauthorized: '로그인이 만료되었거나 인증이 필요합니다.',
  forbidden: '권한 정보를 조회할 수 없습니다. 관리자에게 문의해 주세요.',
  timeout: '권한 확인 시간이 초과되었습니다.',
  invalid: '권한 응답의 형식이 올바르지 않습니다. 관리자에게 문의해 주세요.',
  failed: '권한을 확인할 수 없습니다. 네트워크 연결을 확인해 주세요.',
}

export const permissionText: PermissionText = (key) => MESSAGES[key]

/** 권한 화면 문구 */
export function usePermissionText(): PermissionText {
  return permissionText
}
