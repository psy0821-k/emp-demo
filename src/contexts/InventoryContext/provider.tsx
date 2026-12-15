import { httpClient } from '../../api/http-client-instance'
import { createClientProvider } from '../create-client-provider'
import { InventoryClientContext } from './context'

export const InventoryProvider = createClientProvider(InventoryClientContext, { client: httpClient })
