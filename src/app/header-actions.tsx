import { APP_FEATURES } from '../features'
import { PreferenceControls } from './preference-controls'

const ACTIONS = APP_FEATURES.flatMap(({ name, HeaderActions }) => (HeaderActions ? [{ name, Action: HeaderActions }] : []))

/** 기능들이 헤더 오른쪽에 놓은 것을 모아 그린다 */
export function HeaderActions() {
  return (
    <div className="emp-header-actions">
      <PreferenceControls />
      {ACTIONS.map(({ name, Action }) => (
        <Action key={name} />
      ))}
    </div>
  )
}
