import type { PageId } from '../configs/permission-pages'
import type { CrudAction, PermissionSubject } from '../types/permission-types'

/** 권한 판단. 확인할 수 없으면 항상 false다. 화면 표기용이며 실제 차단은 서버가 한다 */
export function can(subject: PermissionSubject | null, pageId: PageId, action: CrudAction): boolean {
  // 'constructor' 같은 상속 속성을 권한으로 읽지 않는다
  if (subject === null || !Object.hasOwn(subject.permissions, pageId)) return false
  return subject.permissions[pageId]?.[action] === true
}
