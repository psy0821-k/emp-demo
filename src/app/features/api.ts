import type { AppFeature } from '../app-feature'
import { ApiProvider } from './api-provider'

export const apiFeature: AppFeature = { name: 'API 요청', Provider: ApiProvider }
