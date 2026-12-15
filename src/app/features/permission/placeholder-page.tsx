import { PermissionGuard } from '../../../auth/permission-guard'
import type { PageId } from '../../../configs/permission-pages'

/** 권한 페이지의 자리 표시 화면. 현재 역할이 할 수 있는 일을 보여 준다. 실제 화면으로 바꿔 끼운다 */
export function PermissionPlaceholderPage({ page }: { page: { id: PageId; title: string } }) {
  return (
    <section>
      <h1>{page.title}</h1>
      <p className="emp-empty">이 화면은 자리 표시입니다. 현재 역할이 할 수 있는 일만 버튼으로 보입니다.</p>
      <div className="emp-actions">
        <PermissionGuard pageId={page.id} action="create">
          <button type="button">등록</button>
        </PermissionGuard>
        <PermissionGuard pageId={page.id} action="update">
          <button type="button">수정</button>
        </PermissionGuard>
        <PermissionGuard pageId={page.id} action="delete">
          <button type="button">삭제</button>
        </PermissionGuard>
      </div>
    </section>
  )
}
