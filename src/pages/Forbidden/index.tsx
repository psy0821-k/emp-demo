import { usePermissionText } from '../../locales/permission-text'

/** 조회 권한이 없는 페이지에 들어왔을 때의 화면. API가 403을 줄 때도 쓸 수 있다 */
export function ForbiddenPage() {
  const text = usePermissionText()
  return (
    <main className="emp-error-screen">
      <p className="emp-error-code">403</p>
      <h1>{text('forbiddenTitle')}</h1>
      <p>{text('forbiddenDescription')}</p>
    </main>
  )
}
