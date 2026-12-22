import { PermissionGuard } from '../../auth/permission-guard'
import type { PageId } from '../../configs/permission-pages'
import { translateLabel } from '../../i18n/translate-label'
import { usePlaceholderText } from '../../locales/placeholder-text'

/** 권한 페이지의 자리 표시 화면. 현재 역할이 할 수 있는 일을 보여 준다. 실제 화면으로 바꿔 끼운다 */
export function PermissionPlaceholderPage({ page }: { page: { id: PageId; title: string } }) {
  const text = usePlaceholderText()
  return (
    <section>
      <h1>{translateLabel(page.title)}</h1>
      <p className="emp-empty">{text('placeholderNote')}</p>
      <div className="emp-actions">
        <PermissionGuard pageId={page.id} action="create">
          <button type="button">{text('create')}</button>
        </PermissionGuard>
        <PermissionGuard pageId={page.id} action="update">
          <button type="button">{text('edit')}</button>
        </PermissionGuard>
        <PermissionGuard pageId={page.id} action="delete">
          <button type="button">{text('remove')}</button>
        </PermissionGuard>
      </div>
    </section>
  )
}
