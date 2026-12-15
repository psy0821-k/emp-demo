import { ASSET_STATE_VERSION, createAssetState } from './asset-logic'
import type { AssetState } from './asset-logic'
import { trackChanges } from './change-tracker'
import { hrStore } from './hr-handler-utils'

const STORAGE_KEY = 'emp-mock-asset'

/** 자산 목 데이터. 자산을 함께 바꾸는 다른 기능(유지보수)도 같이 쓴다 */
export function loadAssets(): AssetState {
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<AssetState> | null
    if (raw?.version === ASSET_STATE_VERSION && Array.isArray(raw.assets) && Array.isArray(raw.audits)) return raw as AssetState
  } catch {
    // 읽지 못하면 빈 상태를 쓴다
  }
  return createAssetState()
}

export function saveAssets(state: AssetState): void {
  const before = loadAssets().assets
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  const hr = hrStore.load()
  trackChanges('asset', before, state.assets, [...hr.departments, ...hr.employees])
}
