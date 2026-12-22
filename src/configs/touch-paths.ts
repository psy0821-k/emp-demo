/** 창고, 병동에서 태블릿으로 쓰는 화면. 누르는 영역을 크게 한다 */
const TOUCH_PREFIXES = ['/inventory', '/attendance']

export const isTouchPath = (pathname: string) => TOUCH_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
