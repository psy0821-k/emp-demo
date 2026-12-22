import type { AppointmentText, AppointmentTextKey } from './appointment-text-keys'

import ko from './ko/appointment.json'
import en from './en/appointment.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<AppointmentTextKey>(ko, en)

export const appointmentText: AppointmentText = (key) => MESSAGES(key)

/** 발령 화면 문구 */
export function useAppointmentText(): AppointmentText {
  return appointmentText
}
