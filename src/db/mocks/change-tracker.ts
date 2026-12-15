/** 변경 이력 기능을 고르지 않았을 때는 아무것도 남기지 않는다 */
export function trackChanges(
  type: 'employee' | 'asset' | 'patient',
  before: readonly { id: string }[],
  after: readonly { id: string }[],
  names: readonly { id: string; name: string }[] = [],
): void {
  void [type, before, after, names]
}
