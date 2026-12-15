import { httpClient } from '../../api/http-client-instance'
import { createClientProvider } from '../create-client-provider'
import { ItemClientContext } from './context'

export const ItemProvider = createClientProvider(ItemClientContext, { client: httpClient })
