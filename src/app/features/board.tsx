import { BOARD_ROUTES } from '../../configs/board-config'
import type { AppFeature } from '../app-feature'
import { BoardProvider } from '../../contexts/BoardContext/provider'
import { BoardRoute, PostDetailRoute } from './board-routes'
/** 게시판 화면. 권한 모듈과 함께면 메뉴의 주소를 권한 페이지로 등록해야 열린다 */
export const boardFeature: AppFeature = {
  name: '게시판',
  Provider: BoardProvider,
  routes: [
    { path: BOARD_ROUTES.list, element: <BoardRoute /> },
    { path: BOARD_ROUTES.detail, element: <PostDetailRoute /> },
  ],
  menu: [{ path: BOARD_ROUTES.list, label: '게시판' }],
  pageAliases: [{ path: BOARD_ROUTES.detail, pageRoute: BOARD_ROUTES.list, action: 'read' }],
}
