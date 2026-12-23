export type LoginTextKey =
  'intro' | 'headline' | 'shiftDay' | 'shiftEvening' | 'shiftNight' | 'demoTitle' | 'demoNotice' | 'demoManager' | 'demoStaff'

export type LoginText = (key: LoginTextKey, values?: { period?: string }) => string
