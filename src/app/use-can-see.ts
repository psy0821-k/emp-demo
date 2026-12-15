import { usePermissionMenu } from './features/permission/menu'

/** 이 화면을 볼 수 있는지 판단하는 함수. 메뉴를 보이는 기준과 같다 */
export const useCanSee: () => (route: string) => boolean = usePermissionMenu
