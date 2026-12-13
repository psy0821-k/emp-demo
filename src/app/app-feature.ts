import type { ComponentType, ReactNode } from 'react'

export interface AppRoute {
  path: string
  element: ReactNode
}

export interface AppMenuItem {
  path: string
  label: string
}

/** 권한 확인에 쓰는 동작. 권한 모듈의 CRUD 동작과 같은 이름이다 */
export type PageAction = 'create' | 'read' | 'update' | 'delete'

/** 권한 페이지로 등록하지 않은 하위 경로가 따를 권한 페이지(예: 직원 등록 화면은 직원 페이지의 등록 권한) */
export interface PageAlias {
  /** 하위 경로(동적 조각 가능). 여러 별칭이 맞으면 먼저 선언한 것을 쓴다 */
  path: string
  /** 따를 권한 페이지의 경로(권한 페이지로 등록한 경로) */
  pageRoute: string
  action: PageAction
}

/** 기능 하나가 앱에 연결하는 것 */
export interface AppFeature {
  name: string
  /** 앱 전체를 감싸는 프로바이더. 먼저 등록한 기능이 바깥에 온다 */
  Provider?: ComponentType<{ children: ReactNode }> | undefined
  routes?: AppRoute[] | undefined
  /** 틀(헤더, 메뉴) 밖에 그리는 화면(예: 로그인). 보호 라우트 밖에 놓인다 */
  publicRoutes?: AppRoute[] | undefined
  /** 틀 안의 모든 화면을 감싸는 레이아웃 라우트(예: 로그인 확인). 하나만 연결한다 */
  Guard?: ComponentType | undefined
  /** 홈과 없는 화면을 뺀 기능 화면(routes)만 감싸는 레이아웃 라우트(예: 페이지 권한 확인). 하나만 연결한다 */
  RouteGuard?: ComponentType | undefined
  /** 없는 주소에 보일 화면. 하나만 연결한다 */
  NotFound?: ComponentType | undefined
  /** 틀 안의 화면에서 난 오류를 잡는 레이아웃 라우트. 하나만 연결한다 */
  ErrorLayout?: ComponentType | undefined
  /** 메뉴 항목을 보일지 판단하는 훅. 하나만 연결한다 */
  useMenuFilter?: (() => (path: string) => boolean) | undefined
  /** 권한 페이지로 등록하지 않은 하위 경로가 따를 권한 페이지. 권한 기능이 가드에서 읽는다 */
  pageAliases?: PageAlias[] | undefined
  /** 권한 확인 없이 로그인한 모두에게 여는 경로(예: 예시 화면). 권한 기능이 홈, 없는 화면과 함께 연다 */
  openPaths?: string[] | undefined
  /** 헤더 오른쪽에 놓을 것(예: 사용자 이름과 로그아웃) */
  HeaderActions?: ComponentType | undefined
  menu?: AppMenuItem[] | undefined
}
