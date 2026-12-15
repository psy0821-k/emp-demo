/** 사이드바 메뉴 항목. `children`이 있으면 하위 메뉴를 가진 상위 항목이다 */
export interface MenuItem {
  id: string
  label: string
  /** 없으면 링크 없는 글자로 보인다 */
  href?: string | undefined
  /** 보이는지 판단할 때 `isVisible`에 넘겨 보는 권한 이름 */
  permission?: string | undefined
  children?: readonly MenuItem[] | undefined
}

/** 헤더에 보일 로그인한 사용자 정보(표시용) */
export interface AdminUser {
  name: string
  role?: string | undefined
}
