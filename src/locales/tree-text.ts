import type { TreeText, TreeTextKey } from './tree-text-keys'

import ko from './ko/tree.json'
import en from './en/tree.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<TreeTextKey>(ko, en)

export const treeText: TreeText = (key) => MESSAGES(key)

/** 트리 화면 문구 */
export function useTreeText(): TreeText {
  return treeText
}
