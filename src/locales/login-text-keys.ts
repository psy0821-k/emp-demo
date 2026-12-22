export type LoginTextKey = 'intro' | 'headline' | 'shiftDay' | 'shiftEvening' | 'shiftNight'

export type LoginText = (key: LoginTextKey, values?: { period?: string }) => string
