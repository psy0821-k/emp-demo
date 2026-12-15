import { httpClient } from '../../api/http-client-instance'
import { createClientProvider } from '../create-client-provider'
import { SearchClientContext } from './context'

export const GlobalSearchProvider = createClientProvider(SearchClientContext, { client: httpClient })
