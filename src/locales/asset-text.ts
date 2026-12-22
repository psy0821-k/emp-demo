import type { AssetText, AssetTextKey } from './asset-text-keys'

import ko from './ko/asset.json'
import en from './en/asset.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<AssetTextKey>(ko, en)

export const assetText: AssetText = (key) => MESSAGES(key)

/** 자산 화면 문구 */
export function useAssetText(): AssetText {
  return assetText
}
