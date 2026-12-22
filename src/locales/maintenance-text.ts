import type { MaintenanceText, MaintenanceTextKey } from './maintenance-text-keys'

import ko from './ko/maintenance.json'
import en from './en/maintenance.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<MaintenanceTextKey>(ko, en)

export const maintenanceText: MaintenanceText = (key) => MESSAGES(key)

/** 유지보수 화면 문구 */
export function useMaintenanceText(): MaintenanceText {
  return maintenanceText
}
