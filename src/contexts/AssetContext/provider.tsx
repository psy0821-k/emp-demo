import { httpClient } from '../../api/http-client-instance'
import { createClientProvider } from '../create-client-provider'
import { AssetClientContext } from './context'

export const AssetProvider = createClientProvider(AssetClientContext, { client: httpClient })
