import type { AppFeature } from './feature-types'
import { ErrorLayout, NotFoundRoute } from './error-pages-routes'

export const errorPagesFeature: AppFeature = {
  name: 'error-pages',
  NotFound: NotFoundRoute,
  ErrorLayout,
}
