import type { TreeText, TreeTextKey } from './tree-text-keys'

const MESSAGES: Record<TreeTextKey, string> = {
  dragHint: '끌어서 옮기거나, Alt와 방향키로 순서와 상위를 바꿀 수 있습니다.',
}

export const treeText: TreeText = (key) => MESSAGES[key]

/** 트리 화면 문구 */
export function useTreeText(): TreeText {
  return treeText
}
