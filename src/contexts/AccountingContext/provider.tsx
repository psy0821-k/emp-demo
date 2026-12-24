import { httpClient } from '../../api/http-client-instance'
import { createClientProvider } from '../create-client-provider'
import { AccountingClientContext } from './context'

export const AccountingProvider = createClientProvider(AccountingClientContext, { client: httpClient })
