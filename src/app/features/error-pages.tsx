import type { AppFeature } from '../app-feature'
import { ErrorLayout, NotFoundRoute } from './error-pages-routes'

export const errorPagesFeature: AppFeature = {
  name: 'error-pages',
  NotFound: NotFoundRoute,
  ErrorLayout,
}
