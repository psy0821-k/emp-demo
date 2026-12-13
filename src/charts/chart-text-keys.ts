export type ChartTextKey = 'empty' | 'truncated' | 'categoryHeader' | 'labelHeader' | 'valueHeader' | 'ratioHeader' | 'totalLabel'

export type ChartText = (key: ChartTextKey) => string
