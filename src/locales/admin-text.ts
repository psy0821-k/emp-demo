import type { AdminText, AdminTextKey } from './admin-text-keys'

const MESSAGES: Record<AdminTextKey, string> = {
  menuLabel: '주 메뉴',
  skipToContent: '본문으로 바로 가기',
  logout: '로그아웃',
  save: '저장',
  cancel: '취소',
  saving: '저장 중',
  emptyValue: '-',
  openMenu: '메뉴 열기',
  closeMenu: '메뉴 닫기',
}

export const adminText: AdminText = (key) => MESSAGES[key]

/** 관리자 화면 틀 화면 문구 */
export function useAdminText(): AdminText {
  return adminText
}
