import type { BoardText, BoardTextKey } from './board-text-keys'

import ko from './ko/board.json'
import en from './en/board.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<BoardTextKey>(ko, en)

export const boardText: BoardText = (key) => MESSAGES(key)

/** 게시판 화면 문구 */
export function useBoardText(): BoardText {
  return boardText
}
