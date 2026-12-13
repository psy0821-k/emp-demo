export type WidgetTextKey = 'loading' | 'error' | 'retry' | 'noValue' | 'increase' | 'decrease' | 'unchanged'

export type WidgetText = (key: WidgetTextKey) => string
