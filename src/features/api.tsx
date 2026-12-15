import type { AppFeature } from './feature-types'
import { ApiProvider } from './api-provider'

export const apiFeature: AppFeature = { name: 'API 요청', Provider: ApiProvider }
