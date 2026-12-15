import type { BoardText, BoardTextKey } from './board-text-keys'

const MESSAGES: Record<BoardTextKey, string> = {
  pageTitle: '게시판',
  keyword: '검색어',
  search: '검색',
  write: '글쓰기',
  title: '제목',
  body: '내용',
  save: '저장',
  author: '작성자',
  date: '작성일',
  comments: '댓글',
  pinned: '고정',
  pin: '상단 고정',
  unpin: '고정 해제',
  edit: '수정',
  remove: '삭제',
  cancel: '취소',
  back: '게시판 목록',
  addComment: '댓글 등록',
  empty: '글이 없습니다.',
  noComments: '댓글이 없습니다.',
  choose: '선택',
  saved: '저장했습니다.',
  loading: '불러오는 중입니다.',
  loadFailed: '불러오지 못했습니다.',
  actionFailed: '처리하지 못했습니다. 입력한 내용을 확인해 주세요.',
}

export const boardText: BoardText = (key) => MESSAGES[key]

/** 게시판 화면 문구 */
export function useBoardText(): BoardText {
  return boardText
}
