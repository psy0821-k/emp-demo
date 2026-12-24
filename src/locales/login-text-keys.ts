export type LoginTextKey =
  'intro' | 'headline' | 'shiftDay' | 'shiftEvening' | 'shiftNight' | 'demoTitle' | 'demoNotice' | 'demoManager' | 'demoStaff' | 'demoAdmin'

export type LoginText = (key: LoginTextKey, values?: { period?: string }) => string
