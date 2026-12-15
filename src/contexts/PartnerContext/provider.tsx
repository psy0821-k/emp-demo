import { httpClient } from '../../api/http-client-instance'
import { createClientProvider } from '../create-client-provider'
import { PartnerClientContext } from './context'

export const PartnerProvider = createClientProvider(PartnerClientContext, { client: httpClient })
