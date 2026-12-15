import { httpClient } from '../../api/http-client-instance'
import { createClientProvider } from '../create-client-provider'
import { ContractClientContext } from './context'

export const ContractProvider = createClientProvider(ContractClientContext, { client: httpClient })
