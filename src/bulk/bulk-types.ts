/** 일괄 처리의 건별 결과. 서버가 건별로 돌려준 성공, 실패 id를 담는다 */
export interface BulkRunResult {
  succeeded: readonly string[]
  failed: readonly string[]
}

/** 막대에 보일 동작 하나 */
export interface BulkAction {
  /** 동작을 구별하는 값 */
  id: string
  label: string
  /** true면 확인 창을 거친 뒤에 실행한다(삭제처럼 되돌리기 어려운 동작) */
  danger?: boolean | undefined
  /** 선택한 id로 서버 요청 등을 실행하고 건별 결과를 돌려준다. 던지면 전체 실패로 본다 */
  run: (ids: readonly string[]) => Promise<BulkRunResult>
}
