import { currentRegion, selectableRegions } from '../../utils/format-region'
import { REGION_SETTINGS } from '../../configs/region-settings'
import { REGIONS } from '../../configs/regions'

import { REGION_STORAGE_KEY } from '../../configs/storage-keys'
/** 시각을 볼 나라를 고른다. 고른 값은 브라우저에 저장하고 화면을 다시 불러온다 */
export function RegionSelect() {
  const change = (value: string) => {
    try {
      window.localStorage.setItem(REGION_STORAGE_KEY, value)
    } catch {
      return
    }
    window.location.reload()
  }

  return (
    <select aria-label="지역(Region)" value={currentRegion()} onChange={(event) => change(event.target.value)}>
      {selectableRegions(REGION_SETTINGS).map((id) => (
        <option key={id} value={id}>
          {REGIONS[id].name}
        </option>
      ))}
    </select>
  )
}
