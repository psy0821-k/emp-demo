export type PlaceholderTextKey = 'placeholderNote' | 'create' | 'edit' | 'remove'

export type PlaceholderText = (key: PlaceholderTextKey, values?: { period?: string }) => string
