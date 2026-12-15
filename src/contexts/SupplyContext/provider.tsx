import { httpClient } from '../../api/http-client-instance'
import { createClientProvider } from '../create-client-provider'
import { SupplyClientContext } from './context'

export const SupplyProvider = createClientProvider(SupplyClientContext, { client: httpClient })
