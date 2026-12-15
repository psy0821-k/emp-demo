import { httpClient } from '../../api/http-client-instance'
import { createClientProvider } from '../create-client-provider'
import { AdminAccountClientContext } from './context'

export const AdminAccountProvider = createClientProvider(AdminAccountClientContext, { client: httpClient })
