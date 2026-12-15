export type BadgeTextKey = 'increase' | 'decrease' | 'unchanged'

export type BadgeText = (key: BadgeTextKey) => string
