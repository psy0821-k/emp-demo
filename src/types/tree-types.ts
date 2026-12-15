/** 서버가 주는 평평한 목록의 한 줄 */
export interface TreeItem {
  id: string
  /** 최상위면 null */
  parentId: string | null
  label: string
  /** true면 체크, 끌기, 받기가 되지 않는다 */
  disabled?: boolean | undefined
}

export interface TreeNodeData {
  item: TreeItem
  /** 실제로 쓰는 부모(찾을 수 없으면 최상위로 올려 null) */
  parentId: string | null
  childIds: string[]
}

export interface TreeModel {
  /** 최상위 노드 id(목록 순서) */
  roots: readonly string[]
  nodes: ReadonlyMap<string, TreeNodeData>
  /** 순환에 속해 최상위에서 닿지 않아 그리지 않는 노드 id */
  unreachableIds: readonly string[]
}

/** 화면에 그릴 한 줄 */
export interface TreeRow {
  id: string
  depth: number
  setSize: number
  posInSet: number
  hasChildren: boolean
  isExpanded: boolean
}

/** 옮긴 결과. index는 옮기는 노드를 뺀 새 부모의 자식 중 위치 */
export interface TreeMove {
  id: string
  parentId: string | null
  index: number
}
